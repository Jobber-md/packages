import { anchoredMotion, inPlacePopup, popupSurface } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

const bar = [
  'inline-flex h-full items-center gap-1 px-2.5 text-md font-medium whitespace-nowrap text-neutral-muted select-none',
  'transition-[color,box-shadow] duration-fast ease-out hover:text-neutral',
  'data-current:text-neutral data-current:shadow-[inset_0_-0.125rem_0_var(--text-primary)]',
  'data-open:text-neutral',
  'focus-ring',
  'focus-visible:-outline-offset-2',
];

/**
 * Moving between triggers while the menu is open, three things run together in
 * --transition-duration-normal: the viewport glides to the new trigger, resizes to the new
 * content (ui-sdk's --viewport-width and --viewport-height), and the contents cross-fade,
 * sliding in from the side of the trigger they belong to (`data-motion`: `from-start` and
 * `from-end` on the one coming in, `to-start` and `to-end` on the one giving way). Size and
 * position are the only layout properties animated here; ui-sdk documents them for
 * exactly this.
 */
export const navigationMenuStyles = tv({
  slots: {
    root: 'relative',
    list: 'flex items-center gap-1',
    trigger: 'group',
    // At the viewport's corner, its own width, so the viewport takes its size. The room
    // is on the content, not the viewport; a long one scrolls inside the screen's height.
    content: [
      // The room: --popup-padding where a project sets one, as a menu's.
      'absolute start-0 top-0 max-h-(--panel-height) w-max overflow-y-auto p-(--ui-popup-p) [--ui-popup-p:var(--popup-padding,calc(--spacing(3)*var(--density)))]',
      'transition-[opacity,translate] duration-normal ease-out',
      'data-ending-style:opacity-0 data-starting-style:opacity-0',
      'motion-safe:data-starting-style:data-[motion=from-start]:-translate-x-1/4',
      'motion-safe:data-starting-style:data-[motion=from-end]:translate-x-1/4',
      'motion-safe:data-ending-style:data-[motion=to-start]:-translate-x-1/4',
      'motion-safe:data-ending-style:data-[motion=to-end]:translate-x-1/4',
    ],
    link: '',
    // The one popup the open content shows in, clipped to the content's size.
    viewport: [
      popupSurface,
      inPlacePopup,
      anchoredMotion,
      'h-(--viewport-height) w-(--viewport-width) max-w-(--available-width) overflow-hidden [--panel-height:var(--available-height)]',
      'transition-[opacity,scale,width,height,left,top] duration-normal',
    ],
  },
  variants: {
    variant: {
      default: {
        trigger: [
          'inline-flex h-control-md items-center gap-1 rounded-md px-3 text-md font-medium text-neutral select-none',
          'data-open:bg-neutral-subtle-hover',
          'hover:bg-neutral-subtle-hover active:bg-neutral-subtle-pressed',
          'focus-ring',
        ],
        link: [
          'block rounded-md px-3 py-2 text-md text-neutral data-current:font-medium',
          'hover:bg-neutral-subtle-hover active:bg-neutral-subtle-pressed',
          'focus-ring',
        ],
      },
      // The links of an app's top bar: as tall as the bar, the current one underlined.
      bar: { trigger: bar, link: bar },
    },
  },
  defaultVariants: { variant: 'default' },
});
