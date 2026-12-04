import { tv } from '#/utils/tv.js';

export const cardStyles = tv({
  slots: {
    // A card that is a link (`render={<Link />}`) shows the keyboard's ring around it.
    root: 'flex flex-col text-neutral focus-ring',
    // A column of title and description; with a CardAction, a grid with the action at the end of
    // the first row, beside the title and its description.
    header: [
      'flex flex-col gap-1.5',
      'has-data-[slot=card-action]:grid has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto]',
      'has-data-[slot=card-action]:items-start has-data-[slot=card-action]:gap-x-3',
    ],
    title: 'text-heading-3 text-neutral',
    // What sits at the end of the header: a link to all, a button, a menu.
    action:
      'col-start-2 row-span-2 row-start-1 flex items-center gap-2 self-start justify-self-end',
    // The number of items beside a group's title: "In progress 3".
    count: 'ms-2 text-sm font-normal tracking-normal text-neutral-muted tabular-nums',
    description: 'text-md text-neutral-muted',
    content: 'flex flex-col',
    footer: 'flex items-center gap-2',
  },
  variants: {
    appearance: {
      // A white panel on the grey page: lifted by the theme's light shadow, as the floating
      // sidebar, with no border of its own.
      // Its radius is --card-radius where a project sets one, --radius-lg otherwise; what sits
      // inside against the padding rounds its corners with --card-inner-radius.
      outline: {
        root: [
          'rounded-(--ui-card-r) bg-surface shadow-raised [--ui-card-r:var(--card-radius,theme(--radius-lg))]',
          '[--card-inner-radius:max(0px,calc(var(--ui-card-r)-var(--ui-card-p,0px)))]',
        ],
      },
      // The parts' layout and type only, no frame and no padding: a page section, the auth pages.
      plain: {},
    },
    // The card's scale: the
    // padding of the frame and the gap between its parts, one step for all of them. `flush` has
    // neither and clips its content to the corners: a table, a list of rows, a picture. A plain
    // card takes the gap alone.
    size: {
      flush: { root: 'gap-0 overflow-hidden' },
      sm: { root: 'gap-3' },
      md: { root: 'gap-4' },
      lg: { root: 'gap-6' },
    },
    // A rule between the card's children, no gap: rows in a flush card.
    divided: {
      true: { root: 'gap-0 divide-y divide-neutral' },
    },
    // A card standing alone, its header and footer in the middle: a step of the sign-in pages
    // with its form (a message there is an Empty). Only the card's own parts: a card inside
    // it keeps its own alignment.
    align: {
      start: {},
      center: {
        root: [
          '[&>[data-slot=card-header]]:items-center',
          '[&>[data-slot=card-header]]:justify-items-center',
          '[&>[data-slot=card-header]]:text-center',
          '[&>[data-slot=card-header]]:text-balance',
          '[&>[data-slot=card-footer]]:justify-center',
        ],
      },
    },
    // The title's size: a section's heading, or a page's own (`lg`, the auth pages' `<h1>`).
    heading: {
      md: {},
      lg: { title: 'text-heading-2' },
    },
  },
  // The padding of each size: --card-padding-sm, -md and -lg where a project sets them, 16,
  // 20 and 24 px by --density otherwise.
  compoundVariants: [
    {
      appearance: 'outline',
      size: 'sm',
      class: {
        root: 'p-(--ui-card-p) [--ui-card-p:var(--card-padding-sm,calc(--spacing(4)*var(--density)))]',
      },
    },
    {
      appearance: 'outline',
      size: 'md',
      class: {
        root: 'p-(--ui-card-p) [--ui-card-p:var(--card-padding-md,calc(--spacing(5)*var(--density)))]',
      },
    },
    // On a phone a large card steps down to the middle one, so its content keeps the width.
    {
      appearance: 'outline',
      size: 'lg',
      class: {
        root: [
          'p-(--ui-card-p) [--ui-card-p:var(--card-padding-lg,calc(--spacing(6)*var(--density)))] max-md:gap-4',
          'max-md:[--ui-card-p:var(--card-padding-md,calc(--spacing(5)*var(--density)))]',
        ],
      },
    },
  ],
  defaultVariants: {
    appearance: 'outline',
    size: 'md',
    divided: false,
    align: 'start',
    heading: 'md',
  },
});
