import { anchoredMotion, inPlacePopup, popupSurface } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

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
    // caller's (`h-70`); the room at the top is for the highest label, centred on its line.
    plot: [
      '@container/chart-plot grid min-w-0 grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto]',
      'gap-x-2 gap-y-1.5 pt-2 text-xs text-neutral-muted tabular-nums',
    ],
    plotArea: 'relative col-start-2 row-start-1',
    axisY: 'relative col-start-1 row-start-1 w-[var(--chart-axis-y-width,--spacing(9))]',
    axisYTick: 'absolute end-0 translate-y-1/2 whitespace-nowrap',
    axisX: 'relative col-start-2 row-start-2 h-4',
    axisXTick: 'absolute top-0 -translate-x-1/2 whitespace-nowrap rtl:translate-x-1/2',
    grid: 'pointer-events-none absolute inset-0',
    gridLine: 'absolute inset-x-0 border-t border-neutral',
    // The points: a column per category over the whole plot, a toolbar's buttons. Hovered,
    // focused or tapped, a column shows its line across the plot and rings its values.
    points: 'absolute inset-0',
    point:
      'group/point absolute inset-y-0 cursor-default outline-none focus-visible:bg-neutral-subtle',
    pointCrosshair: [
      'pointer-events-none absolute inset-y-0 opacity-0',
      'group-hover/point:opacity-100 group-focus/point:opacity-100',
    ],
    pointMark: 'pointer-events-none absolute left-1/2 size-0',
    pointDot: [
      'pointer-events-none absolute left-1/2 size-2.5 -translate-1/2 rounded-full border-2 bg-surface opacity-0',
      'group-hover/point:opacity-100 group-focus/point:opacity-100',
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
     * (a line chart), or its whole band tinted (a column chart's group of columns).
     */
    highlight: {
      line: { pointCrosshair: 'left-1/2 w-px bg-control' },
      band: { pointCrosshair: 'inset-x-[6%] rounded-sm bg-neutral-subtle' },
    },
  },
  defaultVariants: {
    highlight: 'line',
  },
});
