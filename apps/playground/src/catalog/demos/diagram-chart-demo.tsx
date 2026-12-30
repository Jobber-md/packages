'use client';

import { ChevronDownIcon, ChevronRightIcon } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';

import {
  Diagram,
  DiagramContent,
  DiagramControls,
  DiagramDragPreview,
  DiagramEdge,
  DiagramMinimap,
  DiagramNode,
  DiagramPort,
  DiagramSurface,
  DiagramZoomIn,
  DiagramZoomOut,
  DiagramZoomReset,
  createDiagramController,
} from '@jobber-space/components/diagram';
import type {
  DiagramSurfaceProps,
  DiagramInsets,
  DiagramLayoutNode,
  DiagramMoveKey,
  DiagramPositions,
} from '@jobber-space/components/diagram';
import { layoutTree } from '@jobber-space/components/diagram-layout';
import { ToolbarButton } from '@jobber-space/components/toolbar';

interface Team {
  name: string;
  lead: string;
  parent: string | null;
  /** A small team of a few people: under one parent, three or more of them go in a column. */
  small?: boolean;
}

const initialTeams: Record<string, Team> = {
  studio: { name: 'Harbor Studio', lead: 'Ana Popescu', parent: null },
  design: { name: 'Design', lead: 'Ion Rusu', parent: 'studio' },
  engineering: { name: 'Engineering', lead: 'Maria Lungu', parent: 'studio' },
  sales: { name: 'Sales', lead: 'Dan Cojocaru', parent: 'studio' },
  brand: { name: 'Brand', lead: 'Elena Ceban', parent: 'design' },
  research: { name: 'Research', lead: 'Victor Turcan', parent: 'design' },
  platform: { name: 'Platform', lead: 'Olga Rotari', parent: 'engineering', small: true },
  mobile: { name: 'Mobile', lead: 'Petru Lupu', parent: 'engineering', small: true },
  web: { name: 'Web', lead: 'Irina Bodiu', parent: 'engineering', small: true },
  data: { name: 'Data', lead: 'Sergiu Munteanu', parent: 'engineering', small: true },
  quality: { name: 'Quality', lead: 'Nina Ursu', parent: 'engineering', small: true },
  north: { name: 'North region', lead: 'Radu Ciobanu', parent: 'sales' },
  south: { name: 'South region', lead: 'Lilia Grosu', parent: 'sales' },
};

/* The gap beside a card, the gap between rows and between cards in a column. */
const GAP_X = 24;
const GAP_Y = 56;
const STACK_GAP = 8;

/* Where a stack's line runs, left of its column (half the gap), and where a parent's wires turn. */
const SPINE = GAP_X / 2;
const TURN = GAP_Y / 2;

/* A card's size, fixed, so the page can lay the chart out without measuring it. */
const CARD = { width: 208, height: 60 };
const STACKED = { width: 208, height: 36 };

/* What covers the frame: the toolbar along the top, the minimap on the right, the path below. */
const INSETS: DiagramInsets = { top: 60, right: 216, bottom: 40 };

/* Under this zoom the cards are tiles: their names alone, large. */
const TILES = 0.5;

const childrenOf = (teams: Record<string, Team>, key: string) =>
  Object.keys(teams).filter((child) => teams[child]?.parent === key);

/* A small team with no teams under it: under one parent, three or more of them go in a column. */
const stackable = (teams: Record<string, Team>, key: string) =>
  Boolean(teams[key]?.small) && childrenOf(teams, key).length === 0;

/* A parent's leaves in a column, as `layoutTree` stacks them, for the wires and ports. */
const stackOf = (teams: Record<string, Team>, key: string) => {
  const leaves = childrenOf(teams, key).filter((child) => stackable(teams, child));

  return leaves.length >= 3 ? leaves : [];
};

/* The teams on the chart: none under a closed branch. */
const shownOf = (teams: Record<string, Team>, collapsed: string[]) => {
  const keys = new Set<string>();
  const open = (key: string) => {
    keys.add(key);

    if (!collapsed.includes(key)) {
      childrenOf(teams, key).forEach(open);
    }
  };

  open('studio');
  return keys;
};

/*
 * The chart's places: a tidy tree, top to bottom, the teams in their order, a row as tall as its
 * tallest card and a parent's small teams in a column. `sizes` are the cards' measured ones
 * (the diagram's `layout`) or the page's own (`positions`).
 */
const placeTree = (teams: Record<string, Team>, sizes: DiagramLayoutNode[]) => {
  const size = new Map(sizes.map((node) => [node.key, node]));

  return layoutTree(
    Object.keys(teams)
      .filter((key) => size.has(key))
      .map((key) => ({
        key,
        parent: teams[key]?.parent ?? null,
        width: size.get(key)?.width,
        height: size.get(key)?.height,
      })),
    {
      gap: GAP_X,
      rowGap: GAP_Y,
      stack: { when: (node) => stackable(teams, node.key), gap: STACK_GAP },
    },
  ).positions;
};

/* The page's own sizes of the teams shown, as fixed as their cards are. */
const sizesOf = (teams: Record<string, Team>, shown: Set<string>) =>
  [...shown].map((key) => {
    const parent = teams[key]?.parent;
    const stacked = parent ? stackOf(teams, parent).includes(key) : false;

    return { key, ...(stacked ? STACKED : CARD) };
  });

const chart = createDiagramController();

/**
 * A studio's teams as a chart, top to bottom: laid out by the diagram from the cards' measured
 * sizes (`layout`) or by the page (`positions` with `glide`), one tab stop with the arrows along
 * the tree, a team dragged onto another to move it there, and a view the page steers around its
 * toolbar, minimap and path.
 */
export function DiagramChartDemo({
  wheel,
  background,
  places,
}: {
  wheel: 'pan' | 'zoom';
  background: DiagramSurfaceProps['background'];
  places: 'layout' | 'positions';
}) {
  const [teams, setTeams] = useState(initialTeams);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [tiles, setTiles] = useState(false);
  const [said, setSaid] = useState('Drag a team onto another to move it there.');

  const shown = useMemo(() => shownOf(teams, collapsed), [teams, collapsed]);

  // With `positions`, the page lays the chart out itself, from the sizes it gives the cards.
  const positions = useMemo(() => placeTree(teams, sizesOf(teams, shown)), [teams, shown]);

  // With `layout`, the places come back here, so a branch opened keeps its team where it was.
  const laid = useRef<DiagramPositions>({});
  const pinned = useRef<string | null>(null);
  const fitted = useRef(false);

  /* Moves the view as far as `key` moved between the two layouts, so it stays put on screen. */
  const keep = (key: string, before: DiagramPositions, after: DiagramPositions) => {
    const from = before[key];
    const to = after[key];

    if (!from || !to) {
      return;
    }

    const view = chart.getViewport();
    chart.show(
      {
        x: view.x - (to.x - from.x) * view.zoom,
        y: view.y - (to.y - from.y) * view.zoom,
        zoom: view.zoom,
      },
      { animate: true },
    );
  };

  const levelOf = (key: string): number => {
    const parent = teams[key]?.parent;
    return parent ? levelOf(parent) + 1 : 1;
  };

  const within = (key: string, ancestor: string): boolean => {
    const parent = teams[key]?.parent;
    return parent === ancestor || (parent ? within(parent, ancestor) : false);
  };

  const pathOf = (key: string): string[] => {
    const parent = teams[key]?.parent;
    return [...(parent ? pathOf(parent) : []), teams[key]?.name ?? key];
  };

  // The arrows go along the tree: up to the parent, down to the first child, across to siblings.
  const move = (from: string, key: DiagramMoveKey) => {
    const parent = teams[from]?.parent ?? null;
    const siblings =
      parent === null ? [from] : childrenOf(teams, parent).filter((k) => shown.has(k));
    const index = siblings.indexOf(from);
    const visible = Object.keys(teams).filter((k) => shown.has(k));

    switch (key) {
      case 'ArrowUp':
        return parent ?? undefined;
      case 'ArrowDown':
        return childrenOf(teams, from).find((child) => shown.has(child));
      case 'ArrowLeft':
        return siblings[index - 1];
      case 'ArrowRight':
        return siblings[index + 1];
      case 'Home':
        return visible[0];
      default:
        return visible.at(-1);
    }
  };

  const toggle = (key: string) => {
    const next = collapsed.includes(key) ? collapsed.filter((k) => k !== key) : [...collapsed, key];

    setCollapsed(next);
    pinned.current = key;
  };

  // With `positions`, the view moves once the new places are in, as the cards start to glide.
  const placed = useRef(positions);

  useLayoutEffect(() => {
    if (places === 'positions' && pinned.current) {
      keep(pinned.current, placed.current, positions);
      pinned.current = null;
    }

    placed.current = positions;
  });

  // A team from the list: selected, shown at 100% in the room the overlays leave, and focused
  // at once: its focus doesn't pull the view while it moves there.
  const go = (key: string) => {
    chart.select([key]);
    chart.center(key, { zoom: 1, animate: true });
    chart.focus(key);
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <nav aria-label="Go to a team" className="flex flex-wrap gap-3 text-xs">
        {['quality', 'south', 'research'].map((key) => (
          <button
            key={key}
            type="button"
            className="text-primary underline"
            onClick={() => go(key)}
          >
            {teams[key]?.name}
          </button>
        ))}
      </nav>
      <Diagram
        key={places}
        {...(places === 'positions'
          ? { positions, glide: true }
          : { layout: (nodes: DiagramLayoutNode[]) => placeTree(teams, nodes) })}
        wheel={wheel}
        move={move}
        controller={chart}
        insets={INSETS}
        label={(key) => teams[key]?.name}
        onSelectionChange={(keys) => setSelected(keys[0] ?? null)}
        onViewChange={(view) => {
          // Called on every frame of a pan: the state changes only when the zoom crosses.
          if (view.zoom < TILES !== tiles) {
            setTiles(view.zoom < TILES);
          }
        }}
        onResize={() => {
          // The whole chart in view once the frame has a size: the fit waits for the cards'.
          if (!fitted.current) {
            fitted.current = true;
            chart.fit();
          }
        }}
        onPositionsChange={(next, details) => {
          if (details.reason !== 'layout') {
            return;
          }

          // The diagram's places: a team whose branch opened or closed kept where it was.
          if (pinned.current) {
            keep(pinned.current, laid.current, next);
            pinned.current = null;
          }

          laid.current = next;
        }}
        canDragNode={(key) => teams[key]?.parent !== null}
        canDropNode={(key, target) => target !== teams[key]?.parent && !within(target, key)}
        onNodeDrop={(key, target) => {
          setTeams((current) => ({
            ...current,
            [key]: { ...current[key]!, parent: target },
          }));
          setCollapsed((current) => current.filter((k) => k !== target));
          setSaid(`${teams[key]?.name} moved under ${teams[target]?.name}.`);
        }}
      >
        <DiagramSurface
          aria-label="Teams"
          background={background}
          className="h-[460px] rounded-lg border border-neutral bg-surface-muted"
        >
          <DiagramContent role="tree" aria-label="Teams">
            {[...shown].flatMap((key) => {
              const parent = teams[key]?.parent;

              if (!parent) {
                return [];
              }

              const stacked = stackOf(teams, parent).includes(key);

              return [
                <DiagramEdge
                  key={key}
                  value={key}
                  from={`${parent}:out`}
                  to={stacked ? `${key}:side` : `${key}:in`}
                  arrow={false}
                  // Every wire of a parent turns at one height; a column's share a line beside it.
                  bend={stacked ? { source: TURN, target: SPINE } : TURN}
                />,
              ];
            })}
            {[...shown].map((key) => {
              const team = teams[key]!;
              const children = childrenOf(teams, key);
              const stacked = team.parent !== null && stackOf(teams, team.parent).includes(key);

              return (
                <DiagramNode
                  key={key}
                  value={key}
                  id={`team-${key}`}
                  aria-level={levelOf(key)}
                  aria-expanded={children.length > 0 ? !collapsed.includes(key) : undefined}
                  // The page's own keys come first: Enter opens the team, ↓ opens a closed branch.
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      setSaid(`${team.name} opened.`);
                    } else if (event.key === 'ArrowDown' && collapsed.includes(key)) {
                      event.preventDefault();
                      toggle(key);
                    }
                  }}
                  className={[
                    'flex w-52 items-center gap-2 border border-neutral bg-surface shadow-raised',
                    'data-dragging:opacity-50 data-drop-over:border-primary data-drop-over:ring-3 data-drop-over:ring-primary-subtle',
                    'data-selected:border-primary',
                    // As wide on screen at every zoom.
                    'outline-primary focus-visible:outline-solid focus-visible:[outline-offset:calc(2px/var(--diagram-zoom,1))] focus-visible:[outline-width:calc(2px/var(--diagram-zoom,1))]',
                    stacked ? 'h-9 px-2' : 'h-15 px-3',
                  ].join(' ')}
                >
                  {team.parent === null ? null : stacked ? (
                    <DiagramPort value={`${key}:side`} side="left" className="invisible" />
                  ) : (
                    <DiagramPort value={`${key}:in`} side="top" className="invisible" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div
                      className={
                        tiles
                          ? 'truncate text-lg font-semibold text-neutral'
                          : 'truncate text-sm font-medium text-neutral'
                      }
                    >
                      {team.name}
                    </div>
                    {stacked || tiles ? null : (
                      <div className="truncate text-xs text-neutral-muted">{team.lead}</div>
                    )}
                  </div>
                  {children.length > 0 ? (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={collapsed.includes(key) ? 'Open' : 'Close'}
                      className="rounded-sm p-0.5 text-neutral-muted hover:bg-neutral-subtle"
                      onClick={() => toggle(key)}
                    >
                      {collapsed.includes(key) ? (
                        <ChevronRightIcon aria-hidden className="size-icon-sm" />
                      ) : (
                        <ChevronDownIcon aria-hidden className="size-icon-sm" />
                      )}
                    </button>
                  ) : null}
                  <DiagramPort value={`${key}:out`} side="bottom" className="invisible" />
                </DiagramNode>
              );
            })}
          </DiagramContent>
          <DiagramDragPreview>
            {({ dragging }) => (
              <div className="rounded-lg border border-primary bg-surface px-3 py-2 text-sm text-neutral shadow-raised">
                {teams[dragging ?? '']?.name}
              </div>
            )}
          </DiagramDragPreview>
          <DiagramControls position="top-left">
            <DiagramZoomOut />
            <DiagramZoomReset />
            <DiagramZoomIn />
            <ToolbarButton onClick={() => chart.fit({ animate: true })}>Fit</ToolbarButton>
          </DiagramControls>
          <DiagramMinimap position="top-right" />
          <p className="absolute inset-x-3 bottom-2 z-30 truncate rounded-md bg-surface px-2 py-1 text-xs text-neutral-muted shadow-raised">
            {selected ? pathOf(selected).join(' › ') : 'Select a team to see its path.'}
          </p>
        </DiagramSurface>
      </Diagram>
      <p className="text-xs text-neutral-muted" aria-live="polite">
        {said} Arrows go along the tree; under {TILES * 100}% the cards are tiles.
      </p>
    </div>
  );
}
