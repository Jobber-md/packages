'use client';

import * as SdkToolbar from '@ui-sdk/react/toolbar';
import * as SdkTooltip from '@ui-sdk/react/tooltip';
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type RefObject,
  use,
  useRef,
  useState,
} from 'react';

import { cn, mergeClass } from '#/utils/cn.js';

import { valuePosition } from './chart.core.js';
import { chartStyles } from './chart.styles.js';

const styles = chartStyles();

/*
 * The points of a chart a person can reach: a column per category over the whole plot,
 * each a button of one toolbar (ui-sdk's: one tab stop, ← → between the points, Home and
 * End) with a tooltip of its own. Hovering a column or focusing it shows its tooltip, a
 * line across the plot and a ring on each of its values; a press keeps the tooltip open,
 * so a tap on a phone shows it too. The trigger is named by its category ("Oct 18") and
 * described by its tooltip, so a screen reader hears the values as the arrows move.
 *
 *   <ChartPoints aria-label="Pass rate by day">
 *     <ChartPoint>
 *       <ChartPointTrigger index={0} count={26} aria-label="Oct 18">
 *         <ChartPointDot value={57} color={chartSeriesColor(0)} />
 *       </ChartPointTrigger>
 *       <ChartPointTooltip>
 *         <ChartTooltipTitle>Date: Oct 18</ChartTooltipTitle>
 *         <ChartTooltipList>…</ChartTooltipList>
 *       </ChartPointTooltip>
 *     </ChartPoint>
 *   </ChartPoints>
 *
 * Everything inside renders on the server: the tooltips' texts too, as children.
 */

/** The point's column, which its tooltip finds its highest value in. Set once, never changes. */
const TriggerContext = createContext<RefObject<HTMLButtonElement | null> | null>(null);

/** The toolbar over the plot; its `aria-label` names the chart's points. */
export function ChartPoints({
  className,
  ...props
}: ComponentProps<typeof SdkToolbar.Toolbar> & { 'aria-label': string }) {
  return <SdkToolbar.Toolbar className={mergeClass(styles.points(), className)} {...props} />;
}

/**
 * One category's tooltip and its trigger. Opens at once on hover, as a chart's tooltip
 * follows the pointer; the next one in a row opens at once too (ui-sdk groups them).
 */
export function ChartPoint({
  delay = 0,
  toggleable = true,
  ...props
}: ComponentProps<typeof SdkTooltip.Tooltip>) {
  const trigger = useRef<HTMLButtonElement | null>(null);

  return (
    <TriggerContext value={trigger}>
      <SdkTooltip.Tooltip delay={delay} toggleable={toggleable} {...props} />
    </TriggerContext>
  );
}

export interface ChartPointTriggerProps extends Omit<
  ComponentProps<typeof SdkTooltip.TooltipTrigger>,
  'aria-label' | 'style' | 'render' | 'children'
> {
  /** Which of `count` categories, from 0: the column's place and width. */
  index: number;
  count: number;
  /** The category, as the x axis names it: the tooltip adds the values. */
  'aria-label': string;
  /** Its ChartPointDots. */
  children?: ReactNode;
}

/**
 * The category's column, the whole plot's height: the toolbar's button and the tooltip's
 * trigger. It draws the line across the plot itself; its children are ChartPointDots.
 */
export function ChartPointTrigger({
  index,
  count,
  className,
  children,
  ...props
}: ChartPointTriggerProps) {
  const width = 100 / Math.max(count, 1);

  return (
    <SdkTooltip.TooltipTrigger
      ref={use(TriggerContext) ?? undefined}
      render={<SdkToolbar.ToolbarButton />}
      className={mergeClass(styles.point(), className)}
      style={{ left: `${index * width}%`, width: `${width}%` }}
      {...props}
    >
      <span data-slot="chart-point-crosshair" aria-hidden className={styles.pointCrosshair()} />
      {children}
    </SdkTooltip.TooltipTrigger>
  );
}

/** A value of the category, ringed while its column is hovered or focused, in its series' colour. */
export function ChartPointDot({
  value,
  max,
  min,
  color,
  className,
  style,
  ...props
}: ComponentProps<'span'> & { value: number; max?: number; min?: number; color: string }) {
  return (
    <span
      data-slot="chart-point-dot"
      aria-hidden
      className={cn(styles.pointDot(), className)}
      style={{ top: `${100 - valuePosition(value, max, min)}%`, borderColor: color, ...style }}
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

      const dots = [...column.querySelectorAll('[data-slot="chart-point-dot"]')].map((dot) =>
        dot.getBoundingClientRect(),
      );

      return dots.reduce(
        (highest, dot) => (dot.top < highest.top ? dot : highest),
        dots[0] ?? column.getBoundingClientRect(),
      );
    },
  }));

  return anchor;
}

/** The point's tooltip, above its highest value: ChartTooltipTitle, ChartTooltipList and the rest inside. */
export function ChartPointTooltip({
  className,
  sideOffset = 8,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof SdkTooltip.TooltipContent<unknown>>) {
  const anchor = useHighestValue();

  return (
    <SdkTooltip.TooltipContent
      anchor={anchor}
      className={mergeClass(styles.pointTooltip(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...props}
    />
  );
}
