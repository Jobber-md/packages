import { controlSize, controlText } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * A phone number: the country's button (its flag and calling code) at the start of an
 * InputGroup, the number after it, a line between them.
 */
export const phoneInputStyles = tv({
  slots: {
    // The InputGroup around the button and the number: its height, the field's `size`.
    root: '',
    // Over the group's own border at the start, as tall as the group, its corners the group's.
    country: [
      'relative -my-px -ms-px flex shrink-0 cursor-default items-center gap-1.5 self-stretch rounded-s-[inherit] border-e border-control ps-2.5 pe-2 text-neutral outline-none select-none',
      'transition-[background-color] duration-fast ease-out',
      'hover:bg-neutral-subtle-hover focus-visible:bg-neutral-subtle-hover data-open:bg-neutral-subtle-hover',
      'disabled:cursor-not-allowed data-disabled:cursor-not-allowed',
      // A tap within 44px on a touch screen.
      'tap-target',
    ],
    dial: [controlText, 'tabular-nums'],
    chevron: "text-neutral-subtle [&:not([class*='size-'])]:size-icon-sm",
    // Wide enough for a long name and its calling code.
    content: 'w-80 max-w-[calc(100vw-1rem)]',
  },
  variants: {
    /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
    size: {
      sm: { root: controlSize.sm },
      md: { root: controlSize.md },
      lg: { root: controlSize.lg },
      xl: { root: controlSize.xl },
    },
  },
  defaultVariants: { size: 'md' },
});
