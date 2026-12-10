import { ghost } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/** Previous / next month: a square ghost button the size of a day. */
const navButton = [
  ghost,
  'focus-ring',
  'inline-flex size-(--cell-size) items-center justify-center rounded-md text-neutral-muted',
  'select-none data-disabled:pointer-events-none data-disabled:opacity-disabled',
];

/**
 * The slots are ui-sdk's calendar parts (`calendar-grid`, `calendar-day` …) and the
 * wrappers around them. Every size is a day cell (`--cell-size`): the grid, the
 * caption and the navigation all follow it.
 */
export const calendarStyles = tv({
  slots: {
    // What a project may set: --calendar-padding (12px by --density otherwise).
    root: [
      'relative w-fit text-neutral',
      'p-(--ui-calendar-p) [--ui-calendar-p:var(--calendar-padding,calc(--spacing(3)*var(--density)))]',
    ],
    months: 'relative flex flex-col gap-4 md:flex-row',
    month: 'flex w-full flex-col gap-3',
    nav: 'absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1',
    previous: navButton,
    next: navButton,
    chevron: 'size-icon-md',
    caption: 'flex h-(--cell-size) w-full items-center justify-center gap-1 px-(--cell-size)',
    captionLabel: 'text-md font-medium select-none',
    // The native <select> lies invisible over the label: the label shows the value,
    // the select takes the click and the keyboard and opens the platform's picker.
    dropdown: [
      'relative rounded-md transition-[background-color] duration-fast ease-out hover:bg-neutral-subtle-hover',
      // The select inside takes the focus; the dropdown shows it, as focus-ring would on itself.
      'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid',
    ],
    select: 'absolute inset-0 w-full cursor-pointer appearance-none bg-surface-overlay opacity-0',
    dropdownLabel: [
      'flex h-(--cell-size) items-center gap-1 rounded-md ps-2 pe-1 text-md font-medium select-none',
      '[&>svg]:size-icon-sm [&>svg]:text-neutral-subtle',
    ],
    grid: 'w-full border-collapse',
    // ui-sdk renders the rows itself (a `tr` in `thead`, one per week in `tbody`):
    // they are reached from here. Cells share the width (the caption can be the
    // widest row) and keep their height; an empty cell (a day another month shows) too.
    weekdays: '[&>tr]:flex',
    weekday:
      'flex h-(--cell-size) min-w-(--cell-size) flex-1 items-center justify-center text-xs font-normal text-neutral-muted select-none',
    weeks: '[&>tr]:mt-1 [&>tr]:flex [&>tr]:w-full [&>tr>td]:min-w-(--cell-size) [&>tr>td]:flex-1',
    // ui-sdk's day is the cell itself, which takes the focus. The cell carries the
    // range band; the label inside it carries the day, its focus ring included.
    day: [
      'group/day relative h-(--cell-size) cursor-default p-0 text-center outline-none select-none',
      'data-range-start:rounded-s-md data-range-start:bg-primary-subtle',
      'data-range-middle:bg-primary-subtle data-range-middle:hover:bg-primary-subtle-hover',
      'data-range-end:rounded-e-md data-range-end:bg-primary-subtle',
      'data-disabled:pointer-events-none',
    ],
    dayLabel: [
      'inline-flex size-full items-center justify-center rounded-md text-md text-neutral tabular-nums',
      'transition-[background-color,color] duration-fast ease-out',
      'group-focus-visible/day:outline-2 group-focus-visible/day:outline-offset-2 group-focus-visible/day:outline-focus group-focus-visible/day:outline-solid',
      'group-data-today/day:font-semibold',
      // Days with something on them (`marked`).
      'group-data-marked/day:font-semibold group-data-marked/day:underline group-data-marked/day:underline-offset-4',
      'group-not-data-selected/day:group-hover/day:bg-neutral-subtle-hover',
      'group-not-data-selected/day:group-active/day:bg-neutral-subtle-pressed',
      'group-not-data-selected/day:group-data-today/day:text-primary',
      'group-not-data-selected/day:group-data-outside/day:text-neutral-subtle',
      // A single day and the ends of a range are solid; the middle shows the cell's band.
      'group-data-selected/day:group-not-data-range-middle/day:bg-primary',
      'group-data-selected/day:group-not-data-range-middle/day:text-on-primary',
      'group-data-selected/day:group-not-data-range-middle/day:group-hover/day:bg-primary-hover',
      'group-data-range-middle/day:rounded-none',
      'group-data-disabled/day:line-through group-data-disabled/day:opacity-disabled',
    ],
  },
  variants: {
    size: {
      sm: { root: '[--cell-size:--spacing(7)]' },
      md: { root: '[--cell-size:--spacing(8)]' },
      lg: { root: '[--cell-size:--spacing(9)]' },
    },
  },
  defaultVariants: { size: 'md' },
});

/**
 * The calendar while it loads: the size of one month at each `size`, computed
 * from the same day cell. Wide: 7 cells and the root's padding twice (the same
 * --calendar-padding). Tall: the caption, the weekdays and 6 weeks (8 cells), the
 * caption's gap (gap-3), each week's mt-1 (3 + 6 × 1 spacing steps) and the padding.
 */
export const calendarSkeletonStyles = tv({
  base: [
    'rounded-lg',
    '[--ui-calendar-p:var(--calendar-padding,calc(--spacing(3)*var(--density)))]',
    'h-[calc(var(--cell-size)*8+--spacing(9)+2*var(--ui-calendar-p))]',
    'w-[calc(var(--cell-size)*7+2*var(--ui-calendar-p))]',
  ],
  variants: {
    size: {
      sm: '[--cell-size:--spacing(7)]',
      md: '[--cell-size:--spacing(8)]',
      lg: '[--cell-size:--spacing(9)]',
    },
  },
  defaultVariants: { size: 'md' },
});
