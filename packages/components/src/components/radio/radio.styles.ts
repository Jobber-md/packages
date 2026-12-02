import { tv } from '#/utils/tv.js';

/**
 * As the checkbox: a 16px circle in the control border; chosen, it fills with
 * the primary colour and a dot of the label colour on it. A `tile` holds its
 * own content instead.
 */
export const radioStyles = tv({
  slots: {
    root: [
      'flex size-4 shrink-0 items-center justify-center rounded-full border border-control bg-surface',
      'transition-[background-color,border-color] duration-fast ease-out hover:not-data-checked:border-control-hover',
      'data-checked:border-primary data-checked:bg-primary',
      // ui-sdk marks an invalid field's group with aria-invalid, not its radios: they read the field.
      'in-data-invalid:border-danger',
      'data-disabled:cursor-not-allowed data-disabled:opacity-disabled',
      'focus-ring',
      'in-data-invalid:focus-visible:outline-danger-focus',
    ],
    // The dot fades and grows in, and leaves faster (as the checkbox glyph).
    // ui-sdk keeps it mounted while it animates out, so the old dot fades as the new one appears.
    indicator: [
      'size-1.5 rounded-full bg-current text-on-primary transition-[opacity,scale] duration-fast ease-out',
      'data-unchecked:opacity-0',
      'data-starting-style:opacity-0',
      'data-ending-style:opacity-0',
      'data-ending-style:scale-75 data-starting-style:scale-75',
    ],
  },
  variants: {
    /**
     * `tile`: a square holding its own content (an icon, a colour's swatch) instead of
     * the circle; chosen, it takes the current item's colours. For a palette of choices.
     */
    appearance: {
      check: {},
      tile: {
        root: [
          'size-control-lg rounded-md border-neutral text-neutral-muted [&_svg]:size-icon-md',
          'hover:not-data-checked:border-control-hover hover:not-data-checked:bg-neutral-subtle-hover',
          'data-checked:border-primary data-checked:bg-primary-subtle data-checked:text-primary',
        ],
      },
    },
  },
  defaultVariants: { appearance: 'check' },
});
