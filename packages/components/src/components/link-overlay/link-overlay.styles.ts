import { tv } from '#/utils/tv.js';

/**
 * A card or a row whose whole area opens one page: the link's ::after covers the root, and
 * the root's own links, buttons and fields sit above it, so they stay pressable.
 */
export const linkOverlayStyles = tv({
  slots: {
    root: [
      'relative',
      '[&_:is(a[href],button,input,select,textarea,label,[role=button]):not([data-slot=link-overlay-link])]:relative',
      '[&_:is(a[href],button,input,select,textarea,label,[role=button]):not([data-slot=link-overlay-link])]:z-1',
    ],
    link: 'after:absolute after:inset-0',
  },
  variants: {
    /**
     * Where keyboard focus shows. `card` (the default): around the whole card, its own gap
     * away, rounded as a card is. `row`: inside the row's edges (a list's rows touch each
     * other). `text`: on the link's text, underlined on hover, as a table's name is.
     */
    focus: {
      card: {
        link: [
          // The card's own radius (`--ui-card-r`, which a project's --card-radius sets), so
          // the ring follows its corners; --radius-lg on a root that isn't a Card.
          'outline-none after:rounded-[var(--ui-card-r,theme(--radius-lg))]',
          'focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus focus-visible:after:outline-solid',
        ],
      },
      row: {
        link: [
          'outline-none',
          'focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus focus-visible:after:outline-solid',
        ],
      },
      text: { link: 'rounded-sm underline-offset-4 focus-ring hover:underline' },
    },
  },
  defaultVariants: { focus: 'card' },
});
