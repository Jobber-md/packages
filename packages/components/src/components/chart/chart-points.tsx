'use client';

import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { createContext, use, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentProps, KeyboardEvent, ReactNode, RefObject } from 'react';

import { Tooltip, TooltipContent, TooltipTrigger } from '#/components/tooltip/tooltip.js';
import type {
  TooltipContentProps,
  TooltipProps,
  TooltipTriggerProps,
} from '#/components/tooltip/tooltip.js';
import type { Loose } from '#/sdk/loose.js';
import { createStore, useStore } from '#/utils/store.js';
import type { Store } from '#/utils/store.js';
import type { Look } from '#/variants/variant-of.js';

import { bandVars, valueAtVars } from './chart-scale.js';

/** The point's column, which its tooltip finds its highest value in. Set once, never changes. */
const TriggerContext = createContext<RefObject<HTMLElement | null> | null>(null);

/** The point that Tab stops at: the one focused last, or the first of the chart (`null`). */
const StopContext = createContext<Store<HTMLElement | null> | null>(null);

type ChartPointsState = { orientation: 'horizontal' | 'vertical' };

export type ChartPointsProps = Loose<PartProps<'div', ChartPointsState>> & {
  'aria-label': string;
  /** Which arrow keys move between the points: ← → (the default), or ↑ ↓ over a horizontal plot. */
  orientation?: ChartPointsState['orientation'] | undefined;
  /** Whether the arrows go round from the last point to the first: they do by default. */
  loop?: boolean | undefined;
};

/**
 * The toolbar over the plot; its `aria-label` names the chart's points.
 *
 * The points of a chart a person can reach: a band per category over the whole plot, each a
 * button of one toolbar (one tab stop, ← → between the points, Home and End) with
 * a tooltip of its own. Over a horizontal plot, whose bands are rows, give it
 * `orientation="vertical"`: ↑ ↓ move between them. Hovering a column or focusing it shows its tooltip, a
 * line across the plot and a ring on each of its values; a press keeps the tooltip open,
 * so a tap on a phone shows it too. The trigger is named by its category ("Oct 18") and
 * described by its tooltip, so a screen reader hears the values as the arrows move.
 *
 * ```tsx
 * <ChartPoints aria-label="Pass rate by day">
 *   <ChartPoint>
 *     <ChartPointTrigger index={0} aria-label="Oct 18">
 *       <ChartPointDot value={57} color={chartSeriesColor(0)} />
 *     </ChartPointTrigger>
 *     <ChartPointTooltip>
 *       <ChartTooltipTitle>Date: Oct 18</ChartTooltipTitle>
 *       <ChartTooltipList>…</ChartTooltipList>
 *     </ChartPointTooltip>
 *   </ChartPoint>
 * </ChartPoints>
 * ```
 *
 * Everything inside renders on the server: the tooltips' texts too, as children.
 */
export function ChartPoints({
  orientation = 'horizontal',
  loop = true,
  render,
  ...props
}: ChartPointsProps) {
  const [stop] = useState(() => createStore<HTMLElement | null>(null));
  const [node, setNode] = useState<HTMLElement | null>(null);

  // The points may start past the first category, or the stop's may have gone: Tab still finds one.
  useLayoutEffect(() => {
    if (node && !pointsIn(node).some((point) => point.tabIndex === 0)) {
      stop.set(pointsIn(node)[0] ?? null);
    }
  });

  const own = {
    role: 'toolbar',
    'aria-orientation': orientation,
    'data-orientation': orientation,
    'data-slot': 'chart-points',
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const target = event.defaultPrevented ? null : nextPoint(event, orientation, loop);

      if (target) {
        event.preventDefault();
        target.focus();
      }
    },
  };

  return (
    <StopContext value={stop}>
      {renderElement('div', mergeProps(own, props, { ref: setNode }), render, { orientation })}
    </StopContext>
  );
}

function pointsIn(points: HTMLElement) {
  return [...points.querySelectorAll<HTMLElement>('[data-slot="chart-point"]')].filter(
    (point) => !point.matches(':disabled'),
  );
}

/** The point a key moves to from the focused one; none for another key, or at the end without `loop`. */
function nextPoint(
  event: KeyboardEvent<HTMLElement>,
  orientation: ChartPointsState['orientation'],
  loop: boolean,
): HTMLElement | undefined {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return undefined;
  }

  const points = pointsIn(event.currentTarget);
  const at = points.findIndex((point) => point.contains(event.target as Node));

  if (at === -1) {
    return undefined;
  }

  if (event.key === 'Home') {
    return points[0];
  }

  if (event.key === 'End') {
    return points.at(-1);
  }

  const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
  const [previous, next] =
    orientation === 'vertical'
      ? ['ArrowUp', 'ArrowDown']
      : rtl
        ? ['ArrowRight', 'ArrowLeft']
        : ['ArrowLeft', 'ArrowRight'];

  if (event.key === next) {
    return points[at + 1] ?? (loop ? points[0] : undefined);
  }

  if (event.key === previous) {
    return at > 0 ? points[at - 1] : loop ? points.at(-1) : undefined;
  }

  return undefined;
}

/**
 * One category's tooltip and its trigger. Opens at once on hover, as a chart's tooltip
 * follows the pointer; the next one in a row opens at once too, as tooltips do. A press keeps
 * it open.
 */
export function ChartPoint({ delay = 0, toggleable = true, ...props }: TooltipProps) {
  const trigger = useRef<HTMLElement | null>(null);

  return (
    <TriggerContext value={trigger}>
      <Tooltip delay={delay} toggleable={toggleable} {...props} />
    </TriggerContext>
  );
}

export interface ChartPointTriggerProps extends Omit<
  TooltipTriggerProps,
  'aria-label' | 'style' | 'render' | 'children'
> {
  /**
   * What hovering or focusing it shows across the plot: a line through its values (`line`),
   * or its band tinted (`band`). The names are the app's; without one it is the app's own
   * look for the slot.
   */
  variant?: Look<'chart-point-crosshair'>['variant'];
  /** Which category, from 0: the band's place; its width is the plot's `count`'s share. */
  index: number;
  /** How many categories, when not the plot's (ChartPlot's `count`). */
  count?: number | undefined;
  /** The category, as the x axis names it: the tooltip adds the values. */
  'aria-label': string;
  /** Its ChartPointDots. */
  children?: ReactNode;
}

/**
 * The category's band, across the whole plot (a column, or a horizontal plot's row): the
 * toolbar's button and the tooltip's trigger. It draws the line across the plot (or tints
 * its band) itself; its children are ChartPointDots, or a column or bar chart's
 * ChartPointMark.
 */
export function ChartPointTrigger({
  index,
  count,
  variant,
  children,
  ...props
}: ChartPointTriggerProps) {
  const store = use(StopContext);

  if (!store) {
    throw new Error('A ChartPointTrigger sits in a ChartPoints.');
  }

  const triggerRef = use(TriggerContext);
  const [node, setNode] = useState<HTMLButtonElement | null>(null);
  const stop = useStore(store, (current) => (current === null ? index === 0 : current === node));

  // The tooltip finds the column's highest value in it.
  useLayoutEffect(() => {
    if (triggerRef) {
      triggerRef.current = node;
    }
  }, [triggerRef, node]);

  // The stop's point leaving the chart gives Tab back to the first one.
  useLayoutEffect(
    () => () => {
      if (node !== null && store.get() === node) {
        store.set(null);
      }
    },
    [node, store],
  );

  return (
    <TooltipTrigger
      // A slot of its own, not a toolbar's button, which an app draws as one.
      data-slot="chart-point"
      tabIndex={stop ? 0 : -1}
      style={bandVars(index, count)}
      {...mergeProps(props, { ref: setNode, onFocus: () => store.set(node) })}
    >
      <span data-slot="chart-point-crosshair" data-variant={variant} aria-hidden />
      {children}
    </TooltipTrigger>
  );
}

/** A value of the category, ringed while its column is hovered or focused, in its series' colour. */
export function ChartPointDot({
  value,
  max,
  min,
  color,
  style,
  ...props
}: ComponentProps<'span'> & {
  value: number;
  max?: number | undefined;
  min?: number | undefined;
  color: string;
}) {
  return (
    <span
      data-slot="chart-point-dot"
      aria-hidden
      style={{ ...valueAtVars(value, max, min), borderColor: color, ...style }}
      {...props}
    />
  );
}

/**
 * Where the point's tooltip points, without a ring: a column chart's highest column top in
 * the band, or a bar chart's furthest bar end. A line chart's ChartPointDots do this already.
 */
export function ChartPointMark({
  value,
  max,
  min,
  style,
  ...props
}: ComponentProps<'span'> & {
  value: number;
  max?: number | undefined;
  min?: number | undefined;
}) {
  return (
    <span
      data-slot="chart-point-mark"
      aria-hidden
      style={{ ...valueAtVars(value, max, min), ...style }}
      {...props}
    />
  );
}

/**
 * Where a point's tooltip points: its column's highest value, so it sits just above the
 * line rather than over the chart's title; the column itself while it has none. Read on
 * every placement, so it follows the layout.
 */
function useHighestValue() {
  const trigger = use(TriggerContext);
  const [anchor] = useState(() => ({
    getBoundingClientRect() {
      const column = trigger?.current;

      if (!column) {
        return new DOMRect();
      }

      const dots = [
        ...column.querySelectorAll('[data-slot="chart-point-dot"], [data-slot="chart-point-mark"]'),
      ].map((dot) => dot.getBoundingClientRect());

      return dots.reduce(
        (highest, dot) => (dot.top < highest.top ? dot : highest),
        dots[0] ?? column.getBoundingClientRect(),
      );
    },
  }));

  return anchor;
}

export type ChartPointTooltipProps = Omit<TooltipContentProps, keyof Look<'tooltip-content'>>;

/** The point's tooltip, above its highest value: ChartTooltipTitle, ChartTooltipList and the rest inside. */
export function ChartPointTooltip({ sideOffset = 8, ...props }: ChartPointTooltipProps) {
  const anchor = useHighestValue();

  return (
    // A slot of its own, not the tooltip's, which an app draws as a label.
    <TooltipContent
      data-slot="chart-tooltip-content"
      anchor={anchor}
      sideOffset={sideOffset}
      {...props}
    />
  );
}
