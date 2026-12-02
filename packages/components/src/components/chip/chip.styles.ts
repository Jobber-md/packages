import type { VariantProps } from 'tailwind-variants';

import { tv } from '#/utils/tv.js';

/**
 * A chip: a round filter that stays pressed, in a row of them. `md` is 32 px (a small
 * control), `sm` 28 px.
 *
 * `variant` is how a chip looks before it's pressed: `outline` white with a border, for the
 * grey page; `subtle` a light layer of the text's own colour, no border, so it reads on
 * whatever it stands on: grey on the page, white on the brand's strip, whose text is white.
 * `tone` is how a pressed chip stands out: `primary` in the brand's colour (an outlined chip
 * takes the primary's tint; a subtle one the strip's white action, which the grey page's
 * tint would melt into), `neutral` the inverse surface. On the brand's strip, `subtle` with
 * `primary`.
 *
 * Its count is the number of things behind it, quieter than the label until it's pressed.
 * The group is a wrapping row; a caller makes it one line that scrolls sideways where
 * there's no room (`max-md:flex-nowrap` in a ScrollFade).
 */
export const chipStyles = tv({
  slots: {
    group: 'flex min-w-0 flex-wrap gap-2',
    chip: [
      'group/chip inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap select-none',
      // On a touch screen a tap lands within 44px around it, however small it looks.
      'tap-target relative',
      '[&_svg]:shrink-0',
      // Colours ease on hover and press; it also shrinks slightly while held (the
      // `pressable` recipe, in the same transition list so neither is dropped).
      'transition-[background-color,border-color,color,scale] duration-fast ease-out active:scale-press',
      'data-disabled:pointer-events-none data-disabled:opacity-disabled',
      // The ring stands outside, in the focus colour; on the brand's strip (`data-surface="brand"`
      // on an element around, which the strip itself sets) white, as the focus of every control
      // there.
      'focus-ring in-data-[surface=brand]:focus-visible:outline-on-brand-focus',
    ],
    count: 'font-normal tabular-nums transition-colors duration-fast ease-out',
  },
  variants: {
    variant: {
      // The hover is an ink over the white, drawn as a background image on its colour: as
      // the colour itself the ink would let the page or the strip show through, and as a
      // layer that fades the label above it would seem to jump.
      outline: {
        chip: [
          'border border-neutral bg-surface text-neutral',
          'not-data-pressed:hover:bg-[linear-gradient(var(--bg-neutral-subtle-hover),var(--bg-neutral-subtle-hover))]',
        ],
        count: 'text-neutral-muted',
      },
      // A border of no colour, so a subtle chip is the size of an outlined one. The text's
      // colour is the parent's, so the layer follows it: grey on the page, white on the
      // brand's strip.
      subtle: {
        chip: 'border border-transparent bg-current/8 hover:bg-current/14',
        count: 'text-current/75',
      },
    },
    // The pairs with `primary` are below.
    tone: {
      primary: {},
      neutral: {
        chip: 'data-pressed:border-transparent data-pressed:bg-surface-inverse data-pressed:text-inverse hover:data-pressed:bg-surface-inverse',
        count: 'group-data-pressed/chip:text-inverse',
      },
    },
    size: {
      sm: {
        chip: "h-7 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-icon-sm",
      },
      md: {
        chip: "h-control-sm gap-1.5 px-3 text-sm [&_svg:not([class*='size-'])]:size-icon-md",
      },
    },
  },
  compoundVariants: [
    {
      variant: 'outline',
      tone: 'primary',
      class: {
        // Filled with the primary, as a solid button: a tint of it is hardly apart from the
        // white chips around on the grey page, and reads as the one not pressed.
        chip: 'data-pressed:border-transparent data-pressed:bg-primary data-pressed:text-on-primary hover:data-pressed:bg-primary-hover',
        count: 'group-data-pressed/chip:text-on-primary',
      },
    },
    {
      variant: 'subtle',
      tone: 'primary',
      class: {
        chip: 'data-pressed:bg-brand-action data-pressed:text-on-brand-action hover:data-pressed:bg-brand-action-hover',
        count: 'group-data-pressed/chip:text-on-brand-action',
      },
    },
  ],
  defaultVariants: {
    variant: 'outline',
    tone: 'primary',
    size: 'md',
  },
});

export type ChipStyles = VariantProps<typeof chipStyles>;
