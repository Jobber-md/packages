'use client';

import { ChevronDownIcon, ChevronRightIcon } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';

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
  createDiagramController,
} from '@jobber-space/components/diagram';
import type { DiagramLayout, DiagramMoveKey } from '@jobber-space/components/diagram';
import { layoutTree } from '@jobber-space/components/diagram-layout';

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

/*
 * The chart's places from the cards' measured sizes: a tidy tree, top to bottom, the teams in
 * their order, a row as tall as its tallest card and a parent's small teams in a column.
 */
function placeTree(teams: Record<string, Team>): DiagramLayout {
  return (nodes) => {
    const sizes = new Map(nodes.map((node) => [node.key, node]));
    const tree = Object.keys(teams)
      .filter((key) => sizes.has(key))
      .map((key) => ({
        key,
        parent: teams[key]?.parent ?? null,
        width: sizes.get(key)?.width,
        height: sizes.get(key)?.height,
      }));

    return layoutTree(tree, {
      gap: GAP_X,
      rowGap: GAP_Y,
      stack: { when: (node) => stackable(teams, node.key), gap: STACK_GAP },
    }).positions;
  };
}

const chart = createDiagramController();

/**
 * A studio's teams as a chart, top to bottom: laid out from the cards' measured sizes, one tab
 * stop with the arrows along the tree, a team dragged onto another to move it there.
 */
export function DiagramChartDemo({
  wheel,
  background,
}: {
  wheel: 'pan' | 'zoom';
  background: 'dots' | 'lines' | 'none';
}) {
  const [teams, setTeams] = useState(initialTeams);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [said, setSaid] = useState('Drag a team onto another to move it there.');

  // The teams on the chart: none under a closed branch.
  const shown = useMemo(() => {
    const keys = new Set<string>();
    const open = (key: string) => {
      keys.add(key);

      if (!collapsed.includes(key)) {
        childrenOf(teams, key).forEach(open);
      }
    };

    open('studio');
    return keys;
  }, [teams, collapsed]);

  const layout = useMemo(() => placeTree(teams), [teams]);

  const levelOf = (key: string): number => {
    const parent = teams[key]?.parent;
    return parent ? levelOf(parent) + 1 : 1;
  };

  const within = (key: string, ancestor: string): boolean => {
    const parent = teams[key]?.parent;
    return parent === ancestor || (parent ? within(parent, ancestor) : false);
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

  const toggle = (key: string) =>
    setCollapsed((current) =>
      current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
    );

  const fitted = useRef(false);

  return (
    <div className="flex w-full flex-col gap-2">
      <nav aria-label="Go to a team" className="flex flex-wrap gap-3 text-xs">
        {['quality', 'south', 'research'].map((key) => (
          <a key={key} href={`#team-${key}`} className="text-primary underline">
            {teams[key]?.name}
          </a>
        ))}
      </nav>
      <Diagram
        layout={layout}
        wheel={wheel}
        move={move}
        controller={chart}
        label={(key) => teams[key]?.name}
        onPositionsChange={(_positions, details) => {
          // The whole chart in view, once it has its first places.
          if (details.reason === 'layout' && !fitted.current) {
            fitted.current = true;
            requestAnimationFrame(() => chart.fit());
          }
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
                  className={[
                    'flex items-start gap-2 border border-neutral bg-surface shadow-raised',
                    'data-dragging:opacity-50 data-drop-over:border-primary data-drop-over:ring-3 data-drop-over:ring-primary-subtle',
                    'data-selected:border-primary',
                    stacked ? 'w-52 p-2' : 'w-52 p-3',
                  ].join(' ')}
                >
                  {team.parent === null ? null : stacked ? (
                    <DiagramPort value={`${key}:side`} side="left" className="invisible" />
                  ) : (
                    <DiagramPort value={`${key}:in`} side="top" className="invisible" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-neutral">{team.name}</div>
                    {stacked ? null : <div className="text-xs text-neutral-muted">{team.lead}</div>}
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
          <DiagramControls />
          <DiagramMinimap />
        </DiagramSurface>
      </Diagram>
      <p className="text-xs text-neutral-muted" aria-live="polite">
        {said} Arrows go along the tree; Ctrl+F or a link above brings a team into view.
      </p>
    </div>
  );
}
