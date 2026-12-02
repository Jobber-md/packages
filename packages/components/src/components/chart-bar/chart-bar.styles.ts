import { tv } from '#/utils/tv.js';

/**
 * A row per category: its name, a note and the value on one line, the bar under
 * them. Every bar starts at the same edge and runs on 0–100 % of the same width,
 * so their lengths compare at a glance; the numbers are text, so nothing hides
 * behind a hover. In a narrow list (a phone, a half-width card) the note goes
 * under the name, so the name keeps the line's width.
 */
export const chartBarStyles = tv({
  slots: {
    root: '@container/chart-bars flex flex-col gap-3',
    item: 'flex flex-col gap-1.5',
    header: [
      'grid grid-cols-[minmax(0,1fr)_auto_auto] items-baseline gap-x-3 text-md',
      '@max-md/chart-bars:grid-cols-[minmax(0,1fr)_auto]',
    ],
    label: 'min-w-0 truncate text-neutral',
    note: [
      'text-neutral-muted tabular-nums',
      '@max-md/chart-bars:col-start-1 @max-md/chart-bars:row-start-2',
    ],
    value: [
      'col-start-3 row-start-1 min-w-10 text-end font-medium text-neutral tabular-nums',
      '@max-md/chart-bars:col-start-2',
    ],
    // `relative`: a mark stands on it, a little above and below the bar.
    track: 'relative h-2 w-full rounded-full bg-neutral-subtle',
    // The paint of a series: `bg-primary` unless the bar means something
    // (`bg-danger` for wrong answers, `bg-warning` for what's left unread).
    fill: 'h-full rounded-full bg-primary',
    // A value to compare with (a pass mark): a thin line across the track, in the text's
    // colour, so it reads on any fill; the caller says what it is in words beside the chart.
    mark: 'absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-neutral opacity-60 rtl:translate-x-1/2',
    // The note's line in a narrow list, so a skeleton row is as tall as the row.
    skeletonNote: 'hidden @max-md/chart-bars:flex',
  },
});
