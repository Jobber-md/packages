'use client';

import * as SdkToolbar from '@ui-sdk/react/toolbar';
import * as SdkTooltip from '@ui-sdk/react/tooltip';
import { createContext, use, useRef, useState } from 'react';
import type { ComponentProps, ReactNode, RefObject } from 'react';

import { withSlot } from '#/sdk/with-slot.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { bandVars, valueAtVars } from './chart.core.js';
import { chartStyles } from './chart.styles.js';

const styles = chartStyles();

/** The point's column, which its tooltip finds its highest value in. Set once, never changes. */
const TriggerContext = createContext<RefObject<HTMLButtonElement | null> | null>(null);

/**
 * The toolbar over the plot; its `aria-label` names the chart's points.
 *
 * The points of a chart a person can reach: a band per category over the whole plot, each a
 * button of one toolbar (ui-sdk's: one tab stop, ← → between the points, Home and End) with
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
  /**
   * What hovering or focusing it shows across the plot: a line through its values (`line`,
   * a line chart), or its band tinted (`band`, a column chart).
   */
  highlight?: 'line' | 'band' | undefined;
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
  highlight,
  className,
  children,
  ...props
}: ChartPointTriggerProps) {
  return (
    <SdkTooltip.TooltipTrigger
      ref={use(TriggerContext) ?? undefined}
      render={<SdkToolbar.ToolbarButton />}
      className={mergeClass(styles.point(), className)}
      style={bandVars(index, count)}
      {...props}
    >
      <span
        data-slot="chart-point-crosshair"
        aria-hidden
        className={styles.pointCrosshair({ highlight })}
      />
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
      className={cn(styles.pointDot(), className)}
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
  className,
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
      className={cn(styles.pointMark(), className)}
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

/** The point's tooltip, above its highest value: ChartTooltipTitle, ChartTooltipList and the rest inside. */
export function ChartPointTooltip({
  className,
  sideOffset = 8,
  collisionPadding = 8,
  render,
  ...props
}: ComponentProps<typeof SdkTooltip.TooltipContent<unknown>>) {
  const anchor = useHighestValue();

  return (
    <SdkTooltip.TooltipContent
      // A slot of its own, not the tooltip's: tooltip.css draws `tooltip-content` as a label.
      render={withSlot('chart-tooltip-content', 'div', render)}
      anchor={anchor}
      className={mergeClass(styles.pointTooltip(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...props}
    />
  );
}
