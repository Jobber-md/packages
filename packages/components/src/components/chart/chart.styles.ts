import { anchoredMotion, inPlacePopup, popupSurface } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/*
 * A plot is vertical (values up, categories across: lines, columns) or horizontal (values
 * across from the inline start, categories down: bars). ChartPlot says which on itself,
 * `data-orientation`, and a part whose place depends on it takes its classes by
 * `group-data-[orientation=…]/chart-plot`, so the parts stay server components and are the
 * same in either. Each side's classes are scoped to it, so none needs undoing in the other.
 */
export const chartStyles = tv({
  slots: {
    root: 'flex min-w-0 flex-col gap-3',
    header: 'flex flex-col gap-0.5',
    title: 'text-heading-3 text-neutral',
    description: 'text-md text-neutral-muted',
    legend: 'flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-muted',
    legendItem: 'inline-flex items-center gap-1.5',
    swatch: 'size-2.5 shrink-0 rounded-sm',
    // The plot with its y axis's labels beside it and its x axis's under it. Its height is the
    // caller's (`h-70`); the room at the top is for the highest label, centred on its line, and
    // a horizontal plot's room at the end for the last value's label, centred on its line.
    plot: [
      'group/chart-plot @container/chart-plot grid min-w-0 grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto]',
      'gap-x-2 gap-y-1.5 pt-2 text-xs text-neutral-muted tabular-nums',
      'data-[orientation=horizontal]:pe-4',
    ],
    plotArea: 'relative col-start-2 row-start-1',
    // Values' labels are short; a horizontal plot's categories take up to 40% of its width.
    axisY: [
      'relative col-start-1 row-start-1',
      'group-data-[orientation=vertical]/chart-plot:w-[var(--chart-axis-y-width,--spacing(9))]',
      'group-data-[orientation=horizontal]/chart-plot:w-[var(--chart-axis-y-width,min(--spacing(36),40cqw))]',
    ],
    axisYTick: 'absolute end-0 translate-y-1/2 whitespace-nowrap',
    // A category beside its band: two lines at most, cut with an ellipsis; its tooltip has it all.
    // Aligned to its start: Chrome draws a clamped end-aligned line's ellipsis past the edge.
    axisYCategory:
      'absolute inset-x-0 line-clamp-2 -translate-y-1/2 text-start leading-4 break-words',
    axisX: 'relative col-start-2 row-start-2 h-4',
    axisXTick: 'absolute top-0 -translate-x-1/2 whitespace-nowrap rtl:translate-x-1/2',
    grid: 'pointer-events-none absolute inset-0',
    gridLine: [
      'absolute border-neutral',
      'group-data-[orientation=vertical]/chart-plot:inset-x-0 group-data-[orientation=vertical]/chart-plot:bottom-(--ui-chart-at) group-data-[orientation=vertical]/chart-plot:border-t',
      'group-data-[orientation=horizontal]/chart-plot:inset-y-0 group-data-[orientation=horizontal]/chart-plot:start-(--ui-chart-at) group-data-[orientation=horizontal]/chart-plot:border-s',
    ],
    // The points: a band per category over the whole plot (a column, or a row of a horizontal
    // plot), a toolbar's buttons. Hovered, focused or tapped, a band shows its line across the
    // plot, or is tinted, and rings its values.
    points: 'absolute inset-0',
    point: [
      'group/point absolute cursor-default outline-none focus-visible:bg-neutral-subtle',
      'group-data-[orientation=vertical]/chart-plot:inset-y-0 group-data-[orientation=vertical]/chart-plot:start-(--ui-chart-band-at) group-data-[orientation=vertical]/chart-plot:w-(--ui-chart-band)',
      'group-data-[orientation=horizontal]/chart-plot:inset-x-0 group-data-[orientation=horizontal]/chart-plot:top-(--ui-chart-band-at) group-data-[orientation=horizontal]/chart-plot:h-(--ui-chart-band)',
    ],
    pointCrosshair: [
      'pointer-events-none absolute opacity-0',
      'group-hover/point:opacity-100 group-focus/point:opacity-100',
      'group-data-[orientation=horizontal]/chart-plot:inset-x-0 group-data-[orientation=vertical]/chart-plot:inset-y-0',
    ],
    // Where the tooltip points: the value's place in the middle of the band.
    pointMark: [
      'pointer-events-none absolute size-0',
      'group-data-[orientation=vertical]/chart-plot:start-1/2 group-data-[orientation=vertical]/chart-plot:bottom-(--ui-chart-at)',
      'group-data-[orientation=horizontal]/chart-plot:start-(--ui-chart-at) group-data-[orientation=horizontal]/chart-plot:top-1/2',
    ],
    pointDot: [
      'pointer-events-none absolute size-2.5 rounded-full border-2 bg-surface opacity-0',
      'group-hover/point:opacity-100 group-focus/point:opacity-100',
      'group-data-[orientation=vertical]/chart-plot:start-1/2 group-data-[orientation=vertical]/chart-plot:bottom-(--ui-chart-at) group-data-[orientation=vertical]/chart-plot:-translate-x-1/2 group-data-[orientation=vertical]/chart-plot:translate-y-1/2 group-data-[orientation=vertical]/chart-plot:rtl:translate-x-1/2',
      'group-data-[orientation=horizontal]/chart-plot:start-(--ui-chart-at) group-data-[orientation=horizontal]/chart-plot:top-1/2 group-data-[orientation=horizontal]/chart-plot:-translate-1/2 group-data-[orientation=horizontal]/chart-plot:rtl:translate-x-1/2',
    ],
    pointTooltip: [
      inPlacePopup,
      popupSurface,
      anchoredMotion,
      'flex max-w-64 flex-col gap-1.5 px-2.5 py-2 text-sm',
    ],
    tooltipTitle: 'font-medium text-neutral',
    tooltipDescription: 'line-clamp-3 text-neutral-muted',
    tooltipList: 'flex flex-col gap-1',
    tooltipItem: 'flex items-center gap-2',
    tooltipLabel: 'min-w-0 flex-1 text-neutral-muted',
    tooltipValue: 'ms-auto ps-2 font-medium text-neutral tabular-nums',
  },
  variants: {
    /**
     * What a hovered or focused point shows across the plot: a line through its values
     * (a line chart), or its whole band tinted (a column or bar chart's group).
     */
    highlight: {
      line: {
        pointCrosshair: [
          'bg-control',
          'group-data-[orientation=vertical]/chart-plot:start-1/2 group-data-[orientation=vertical]/chart-plot:w-px',
          'group-data-[orientation=horizontal]/chart-plot:top-1/2 group-data-[orientation=horizontal]/chart-plot:h-px',
        ],
      },
      band: {
        pointCrosshair: [
          'rounded-sm bg-neutral-subtle',
          'group-data-[orientation=horizontal]/chart-plot:inset-y-[6%] group-data-[orientation=vertical]/chart-plot:inset-x-[6%]',
        ],
      },
    },
  },
  defaultVariants: {
    highlight: 'line',
  },
});
