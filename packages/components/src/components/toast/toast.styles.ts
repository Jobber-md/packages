import { inPlacePopup } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

const stack = [
  '[--peek:--spacing(2.5)]',
  '[--scale:calc(max(0,1-(var(--toast-index)*0.08)))] [--shrink:calc(1-var(--scale))]',
  '[--height:var(--toast-front-height,var(--toast-height))]',
  // ui-sdk sets the swipe variables only while a toast is swiped.
  '[--swipe-x:var(--toast-swipe-x,0px)] [--swipe-y:var(--toast-swipe-y,0px)]',
  '[--offset-y:calc(var(--toast-offset,0px)+var(--toast-index)*var(--gap)+var(--swipe-y))]',
  // The newest is its own height. So is one leaving from the front, which keeps `data-front`
  // while ui-sdk already leaves it out of --toast-front-height: it doesn't collapse as it fades.
  'z-[calc(1000-var(--toast-index))] h-(--height) data-front:h-(--toast-height) data-expanded:h-(--toast-height)',
  '[transform:translateX(var(--swipe-x))_translateY(calc(var(--swipe-y)+(var(--toast-index)*var(--peek))+(var(--shrink)*var(--height))))_scale(var(--scale))]',
  'data-expanded:[transform:translateX(var(--swipe-x))_translateY(var(--offset-y))]',
];

const motion = [
  '[transition:transform_var(--transition-duration-slow)_var(--ease-out),opacity_var(--transition-duration-slow)_var(--ease-out),height_var(--transition-duration-normal)_var(--ease-out)]',
  // The toast follows the finger while swiped.
  'data-swiping:transition-none',
  // Entering: from above the screen's top edge.
  'data-starting-style:[transform:translateY(-150%)] data-starting-style:opacity-0',
  // Leaving (timed out, closed, pushed past the third): it fades where it is. ui-sdk makes it
  // `inert` at once, so its buttons take no press (an Undo after the time ran out would come
  // too late) and a click goes through it; the region catches that one (below).
  'data-ending-style:opacity-0',
  // Swiped away: up, the one way ui-sdk dismisses a toast at the top's middle (down snaps back).
  'data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--offset-y)-150%))]',
  // The same exit while the stack is expanded, which otherwise wins over it.
  'data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--offset-y)-150%))]',
  // Reduced motion: no sliding; the theme's durations are 0 there too.
  'motion-reduce:[transition:opacity_var(--transition-duration-normal)_var(--ease-out)]',
  'motion-reduce:data-starting-style:transform-none',
  'motion-reduce:data-ending-style:transform-none',
];

/**
 * Stacked toasts at the top centre, under the header (full width on phones), on ui-sdk's stack
 * variables: the region sets --toast-front-height (the newest toast's height),
 * --toast-stack-height and --toast-count; each toast gets --toast-index (0 for the newest),
 * --toast-offset (the heights of the toasts in front of it), --toast-height (its own) and,
 * while swiped, --toast-swipe-x/-y. The newest is on top. Collapsed, the toasts behind it take
 * its height, peek out below it and shrink; expanded (hover or focus in the region), each sits
 * below the ones in front of it. Motion uses transitions, not keyframes, so toasts added in
 * quick succession retarget instead of restarting; enter and swipe-out share
 * --transition-duration-slow (a sheet's) with the --ease-out curve, height changes take
 * --transition-duration-normal.
 */
export const toastStyles = tv({
  slots: {
    region: [
      inPlacePopup,
      '[--gap:--spacing(3)]',
      // The browser's popover defaults (centred, padded, scrolling) give way to ours.
      'fixed bottom-auto m-0 overflow-visible border-0 bg-transparent p-0 outline-none',
      // Under the header (--height-nav, 52px on a phone; AppShell) and the status bar.
      '[--below-nav:calc(env(safe-area-inset-top)+var(--height-nav-phone))]',
      'md:[--below-nav:calc(env(safe-area-inset-top)+var(--height-nav))]',
      'top-[calc(var(--below-nav)+--spacing(2))]',
      // In sight while the on-screen keyboard scrolls the page up: ui-sdk sets
      // --visual-viewport-top on the region (0 without one).
      'mt-(--visual-viewport-top)',
      // A phone: the screen's width less its 16px gutters. Wider: a column of 360px in the
      // window's middle. Not the right corner: a page's own actions (Edit, Publish, delete) sit
      // there just under the header, and so do the bell's and the avatar's menus, which ui-sdk
      // keeps under the toasts; a toast there took the click meant for them (QA of 2026-11-24).
      // ui-sdk's own centring (left 50%, translate -50%) gives way to these margins, which hold
      // on a phone too.
      'right-safe-4 left-safe-4 w-auto translate-none',
      'sm:inset-x-0 sm:mx-auto sm:w-90',
      // As tall as the newest toast, or the whole expanded stack, so hovering its gaps keeps it open.
      'h-(--toast-front-height) data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*var(--gap))]',
      // It takes a new height 260ms late (a sheet's duration, held with reduced motion too, as
      // it moves nothing): a toast that has just left is inert, and a press aimed at it, its ×
      // or Undo, lands on the region instead of the page's button that was under it (QA of
      // 2026-11-24: a late press on × opened "Delete the assignment?").
      '[transition:opacity_var(--transition-duration-normal)_var(--ease-out),visibility_var(--transition-duration-normal)_var(--ease-out),height_0s_linear_260ms]',
      // Always in sight, an open menu or popover included: ui-sdk keeps
      // the region above every popup opened after it, and a toast that covers a menu's item is
      // closed with its × (or Escape, or a swipe up). Stepping aside while a popup was open
      // read as a toast that vanished and came back.
    ],
    root: [
      'group/toast absolute top-0 right-0 w-full origin-top select-none',
      // What a project may set: --toast-radius (--radius-lg otherwise); its padding is the
      // content's, --toast-padding.
      'rounded-(--ui-toast-r) [--ui-toast-r:var(--toast-radius,theme(--radius-lg))]',
      'border border-neutral bg-surface-overlay text-neutral',
      'shadow-overlay',
      'focus-ring',
      ...stack,
      ...motion,
    ],
    // The toasts behind the newest show only their edge while the stack is collapsed.
    content: [
      'flex items-start gap-3 overflow-hidden transition-opacity duration-normal ease-out',
      // --toast-padding where a project sets one, 14px by --density otherwise; 4px less at
      // the end, where the × brings its own room.
      'py-(--ui-toast-p) ps-(--ui-toast-p) pe-[calc(var(--ui-toast-p)-var(--spacing))] [--ui-toast-p:var(--toast-padding,calc(--spacing(3.5)*var(--density)))]',
      'group-not-data-front/toast:group-not-data-expanded/toast:opacity-0',
    ],
    // Status icon, aligned with the title's first line.
    icon: 'mt-0.5 size-icon-md shrink-0',
    body: 'flex min-w-0 flex-1 flex-col gap-0.5',
    title: 'text-md font-medium text-pretty text-neutral',
    description: 'text-sm text-pretty text-neutral-muted',
    action: [
      'inline-flex h-control-sm shrink-0 items-center rounded-md bg-neutral-subtle px-control-sm text-md font-medium text-neutral transition-colors duration-fast',
      'hover:bg-neutral-subtle-pressed active:bg-neutral-subtle-pressed',
      'data-pending:cursor-progress data-pending:opacity-disabled',
      'focus-ring',
    ],
    // First in the row and always shown: at the toast's start it lies over the page's title, not
    // over the actions at the end of the page's header. On a touch screen it takes a tap within
    // 44px (the row's 10px padding holds it from the clip).
    close: [
      'tap-target relative -mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md text-neutral-subtle transition-colors duration-fast',
      'hover:bg-neutral-subtle-hover hover:text-neutral active:bg-neutral-subtle-pressed',
      'focus-ring',
    ],
  },
});
