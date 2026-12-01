import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';

import { chartBarStyles } from './chart-bar.styles.js';

const styles = chartBarStyles();

/*
 * Horizontal bars on 0–100 %, in HTML: a list whose rows carry their numbers as
 * text, with the bar as their picture. Server-renderable, no JavaScript and no
 * measuring: a bar's length is a percentage of its track. Inside `Chart`, the
 * figure's caption names the list.
 *
 *   <Chart>
 *     <ChartHeader><ChartTitle>…</ChartTitle></ChartHeader>
 *     <ChartBars>
 *       <ChartBar>
 *         <ChartBarHeader>
 *           <ChartBarLabel>Q3 · How do you greet a caller?</ChartBarLabel>
 *           <ChartBarNote>12 of 15</ChartBarNote>
 *           <ChartBarValue>80 %</ChartBarValue>
 *         </ChartBarHeader>
 *         <ChartBarTrack>
 *           <ChartBarFill value={80} className="bg-danger" />
 *         </ChartBarTrack>
 *       </ChartBar>
 *     </ChartBars>
 *   </Chart>
 */

export function ChartBars({ className, ...props }: ComponentProps<'ul'>) {
  return <ul data-slot="chart-bars" className={cn(styles.root(), className)} {...props} />;
}

export function ChartBar({ className, ...props }: ComponentProps<'li'>) {
  return <li data-slot="chart-bar" className={cn(styles.item(), className)} {...props} />;
}

/** The line above the bar: label, note, value. */
export function ChartBarHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="chart-bar-header" className={cn(styles.header(), className)} {...props} />;
}

/** The category's name, on one line; a narrow list moves the note under it before cutting it. */
export function ChartBarLabel({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="chart-bar-label" className={cn(styles.label(), className)} {...props} />;
}

/** What the share counts, in words ("12 of 15"): before the value, or under the name in a narrow list. */
export function ChartBarNote({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="chart-bar-note" className={cn(styles.note(), className)} {...props} />;
}

/** The value the bar draws, formatted by the caller ("80 %"). */
export function ChartBarValue({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="chart-bar-value" className={cn(styles.value(), className)} {...props} />;
}

/** The full width, 100 %. A picture of the value already written above it, so hidden from screen readers. */
export function ChartBarTrack({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="chart-bar-track"
      aria-hidden
      className={cn(styles.track(), className)}
      {...props}
    />
  );
}

export interface ChartBarFillProps extends ComponentProps<'div'> {
  /** 0–100; outside it, the bar stops at the track's ends. */
  value: number;
}

/** The bar itself, `value` % of the track. Its paint is a class: `bg-danger`. */
export function ChartBarFill({ value, className, style, ...props }: ChartBarFillProps) {
  const width = Math.min(Math.max(value, 0), 100);

  return (
    <div
      data-slot="chart-bar-fill"
      className={cn(styles.fill(), className)}
      style={{ width: `${width}%`, ...style }}
      {...props}
    />
  );
}

export interface ChartBarMarkProps extends ComponentProps<'div'> {
  /** 0–100: where on the track it stands. */
  value: number;
}

/** A value the bar is compared with, as a line across the track: a pass mark, a target. */
export function ChartBarMark({ value, className, style, ...props }: ChartBarMarkProps) {
  const at = Math.min(Math.max(value, 0), 100);

  return (
    <div
      data-slot="chart-bar-mark"
      className={cn(styles.mark(), className)}
      style={{ insetInlineStart: `${at}%`, ...style }}
      {...props}
    />
  );
}
