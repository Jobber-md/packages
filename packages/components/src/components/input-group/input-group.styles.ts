import { controlGroup, controlSize, groupButton, groupInput } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/**
 * The design's search is this group: a leading icon, the input, an optional
 * clear button; its width (`w-60`) is the caller's. `surface="brand"` on the brand's strip,
 * `size="lg"` for a page's own large search.
 */
export const inputGroupStyles = tv({
  slots: {
    // Red as its input is: a Field's error, or a control's own (aria-invalid on the input).
    root: [
      controlGroup,
      'has-[>[data-slot=input][aria-invalid=true]]:border-danger',
      'has-[>[data-slot=input][aria-invalid=true]]:focus-within:outline-danger-focus',
    ],
    // Beside the input, on whichever side it stands. Clicks reach the group, which focuses the input.
    // A unit reads as text (muted); an icon is a mark, one step quieter.
    addon: [
      'flex shrink-0 items-center justify-center text-neutral-muted first:ps-2 last:pe-2',
      '[&_svg]:size-icon-md [&_svg]:text-neutral-subtle',
    ],
    // An addon before it already leaves the room; less padding keeps the text beside the icon.
    input: [groupInput, '[[data-slot=input-group-addon]+&]:ps-2'],
    button: [groupButton, '[&_svg]:size-icon-md'],
  },
  variants: {
    // Where the group sits: the page (the default) or the brand's strip, where
    // it is white with no border and its focus ring is the one of a control on the brand.
    surface: {
      page: {},
      brand: {
        root: [
          'border-transparent focus-within:border-transparent hover:border-transparent',
          'focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-on-brand-focus',
        ],
      },
    },
    // A control's height, small (32 px) or the default (36), or a page's own large search: 44 px,
    // 48 px from md.
    size: {
      sm: { root: controlSize.sm },
      md: {},
      lg: { root: 'h-11 rounded-lg md:h-12', input: 'text-lg' },
    },
  },
  defaultVariants: { surface: 'page', size: 'md' },
});
