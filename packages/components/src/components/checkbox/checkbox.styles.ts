import { tv } from '#/utils/tv.js';

export const checkboxStyles = tv({
  slots: {
    root: [
      'flex size-4 shrink-0 items-center justify-center rounded-sm border border-control bg-surface text-on-primary',
      'transition-[background-color,border-color] duration-fast ease-out hover:not-data-checked:not-data-indeterminate:border-control-hover',
      // ui-sdk marks an invalid field's checkbox with aria-invalid, or its group's: the field reads both.
      'in-data-invalid:border-danger aria-invalid:border-danger',
      'data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary',
      'data-disabled:cursor-not-allowed data-disabled:opacity-disabled',
      'focus-ring',
      'in-data-invalid:focus-visible:outline-danger-focus aria-invalid:focus-visible:outline-danger-focus',
    ],
    // The glyph fades and grows in as the box fills, and leaves faster. It's a
    // tiny glyph on a filled box, so it can start smaller than a surface would
    // (0.75, never 0). ui-sdk keeps it mounted while it animates out;
    // with `keepMounted` the unchecked glyph stays transparent. Reduced motion
    // makes the durations 0.
    indicator: [
      'flex transition-[opacity,scale] duration-fast ease-out',
      'data-unchecked:not-data-indeterminate:opacity-0',
      'data-starting-style:opacity-0',
      'data-ending-style:opacity-0',
      'data-ending-style:scale-75 data-starting-style:scale-75',
    ],
    // The glyph inside the 16px box; its stroke is heavier than an icon's so it reads at that size.
    glyph: 'size-icon-sm stroke-3',
  },
});
