import type { ComponentProps } from 'react';

import { plotVars, valueVars } from '#/components/chart/chart-scale.js';
import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

/**
 * Horizontal bars on 0–100 (or 0–`max`, the list's), in HTML: a list whose rows carry their
 * numbers as text, with the bar as their picture. Server-renderable, no JavaScript and no
 * measuring: a bar's length is a percentage of its track. Inside `Chart`, the
 * figure's caption names the list.
 *
 * ```tsx
 * <Chart>
 *   <ChartHeader><ChartTitle>…</ChartTitle></ChartHeader>
 *   <ChartBars>
 *     <ChartBar>
 *       <ChartBarHeader>
 *         <ChartBarLabel>Q3 · How do you greet a caller?</ChartBarLabel>
 *         <ChartBarNote>12 of 15</ChartBarNote>
 *         <ChartBarValue>80 %</ChartBarValue>
 *       </ChartBarHeader>
 *       <ChartBarTrack>
 *         <ChartBarFill value={80} className="bg-danger" />
 *       </ChartBarTrack>
 *     </ChartBar>
 *   </ChartBars>
 * </Chart>
 * ```
 */
export interface ChartBarsProps extends ComponentProps<'ul'>, Look<'chart-bars'> {
  /** What a full track is worth, for every bar: 100 by default (percent); a count's highest. */
  max?: number | undefined;
}

export function ChartBars({ max, style, ...props }: ChartBarsProps) {
  return (
    <ul
      data-slot="chart-bars"
      style={{ ...plotVars(max), ...style }}
      {...withLook('chart-bars', props)}
    />
  );
}

/** How far along the track `value` is, from 0 to the list's `max`, in CSS. */
const BAR_SHARE = 'calc(clamp(0, var(--ui-chart-v) / var(--chart-max, 100), 1) * 100%)';

export function ChartBar(props: ComponentProps<'li'>) {
  return <li data-slot="chart-bar" {...props} />;
}

/** The line above the bar: label, note, value. */
export function ChartBarHeader(props: ComponentProps<'div'>) {
  return <div data-slot="chart-bar-header" {...props} />;
}

/** The category's name, on one line; a narrow list moves the note under it before cutting it. */
export function ChartBarLabel(props: ComponentProps<'span'>) {
  return <span data-slot="chart-bar-label" {...props} />;
}

/** What the share counts, in words ("12 of 15"): before the value, or under the name in a narrow list. */
export function ChartBarNote(props: ComponentProps<'span'>) {
  return <span data-slot="chart-bar-note" {...props} />;
}

/** The value the bar draws, formatted by the caller ("80 %"). */
export function ChartBarValue(props: ComponentProps<'span'>) {
  return <span data-slot="chart-bar-value" {...props} />;
}

/** The full width, 100 %. A picture of the value already written above it, so hidden from screen readers. */
export function ChartBarTrack(props: ComponentProps<'div'>) {
  return <div data-slot="chart-bar-track" aria-hidden {...props} />;
}

export interface ChartBarFillProps extends Omit<ComponentProps<'div'>, 'color'> {
  /** From 0 to the list's `max` (100); outside it, the bar stops at the track's ends. */
  value: number;
  /** What a full track is worth, when not the list's. */
  max?: number | undefined;
  /** Its paint, as the other charts take it: `chartSeriesColor(index)` or a role; `bg-*` still works. */
  color?: string | undefined;
}

/** The bar itself, its share of the track. Primary unless `color` (or a `bg-*` class) says. */
export function ChartBarFill({ value, max, color, style, ...props }: ChartBarFillProps) {
  return (
    <div
      data-slot="chart-bar-fill"
      style={{
        ...valueVars(value, max),
        width: BAR_SHARE,
        ...(color === undefined ? {} : { backgroundColor: color }),
        ...style,
      }}
      {...props}
    />
  );
}

export interface ChartBarMarkProps extends ComponentProps<'div'> {
  /** Where on the track it stands, from 0 to the list's `max` (100). */
  value: number;
  /** What a full track is worth, when not the list's. */
  max?: number | undefined;
}

/** A value the bar is compared with, as a line across the track: a pass mark, a target. */
export function ChartBarMark({ value, max, style, ...props }: ChartBarMarkProps) {
  return (
    <div
      data-slot="chart-bar-mark"
      style={{ ...valueVars(value, max), insetInlineStart: BAR_SHARE, ...style }}
      {...props}
    />
  );
}
