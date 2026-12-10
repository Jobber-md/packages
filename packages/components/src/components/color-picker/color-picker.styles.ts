import { iconButtonStyles } from '#/components/icon-button/icon-button.styles.js';
import { control } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/*
 * Under a colour that lets light through: squares, so how much of it is transparent shows.
 * Each class is written whole, since Tailwind reads the text of this file.
 */

/** The colour as a gradient, since a plain colour can only be the last layer. */
const filled =
  '[background:linear-gradient(var(--color-picker-color),var(--color-picker-color)),repeating-conic-gradient(var(--bg-neutral-subtle-pressed)_0_25%,var(--surface)_0_50%)_0_0/--spacing(2)_--spacing(2)]';

const sliderTrack =
  '[background:var(--color-slider-background),repeating-conic-gradient(var(--bg-neutral-subtle-pressed)_0_25%,var(--surface)_0_50%)_0_0/--spacing(2)_--spacing(2)]';

/**
 * A thumb lies on any colour: a light ring in a dark one, whatever the theme, centred on its
 * point. ui-sdk places it (inline left and top).
 */
const thumb = [
  'size-4 -translate-1/2 rounded-full border-2 border-(--on-media) shadow-raised',
  'bg-(--color-picker-color) outline-1 outline-(--backdrop) outline-solid',
  'tap-target focus-ring',
  'transition-[scale] duration-fast ease-out active:scale-110',
  'data-disabled:cursor-not-allowed',
];

export const colorPickerStyles = tv({
  slots: {
    // Each part dims itself when disabled: the inputs and the button do so already.
    root: 'flex w-full min-w-0 flex-col gap-3',
    // Touch moves the thumb, so it mustn't scroll the page.
    area: [
      'relative h-40 w-full cursor-crosshair touch-none rounded-md select-none',
      '[background:var(--color-area-background)]',
      'data-disabled:cursor-not-allowed data-disabled:opacity-disabled data-readonly:cursor-default',
    ],
    areaCanvas: 'absolute inset-0 size-full rounded-[inherit]',
    areaThumb: thumb,
    slider: [
      'relative cursor-pointer touch-none rounded-full select-none',
      sliderTrack,
      'data-[orientation=horizontal]:h-3 data-[orientation=horizontal]:w-full',
      'data-[orientation=vertical]:h-40 data-[orientation=vertical]:w-3',
      'data-disabled:cursor-not-allowed data-disabled:opacity-disabled data-readonly:cursor-default',
    ],
    sliderThumb: [
      thumb,
      'data-[orientation=horizontal]:top-1/2 data-[orientation=vertical]:left-1/2',
    ],
    swatch: [
      'size-control-md shrink-0 rounded-md border border-control data-disabled:opacity-disabled',
      filled,
    ],
    input: [control, 'tabular-nums'],
    channelInput: [control, 'px-2 text-center tabular-nums'],
    // The browsers that can't pick from the screen show no button for it.
    eyeDropper: [
      iconButtonStyles({ variant: 'outline', tone: 'neutral' }),
      'data-unsupported:hidden',
    ],
    // On the list, not its items: ui-sdk marks an item disabled in a read-only picker too.
    swatches: 'flex flex-wrap gap-2 data-disabled:opacity-disabled',
    swatchItem: [
      'relative size-7 shrink-0 rounded-md border border-control outline-none',
      filled,
      'transition-[scale] duration-fast ease-out active:scale-press',
      // The chosen one: a ring with a gap, so it reads beside a preset of any colour.
      'data-selected:border-surface data-selected:ring-2 data-selected:ring-primary',
      'focus-ring',
      'data-disabled:cursor-not-allowed',
    ],
  },
});
