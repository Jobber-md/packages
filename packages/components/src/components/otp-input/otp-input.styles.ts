import { tv } from '#/utils/tv.js';

export const otpInputStyles = tv({
  slots: {
    // The one real input lies over the slots: it takes the pointer, so the slots read the root's hover.
    root: 'group/otp flex items-center justify-center gap-2',
    group: 'flex min-w-0 items-center gap-2 sm:gap-3',
    // One slot per character, 48 px, a step over the large control: the code is its step's
    // one field. Narrower where six don't fit (a phone), never shorter. Framed as any field;
    // a filled slot's border darkens a step, so the progress through the code reads at a
    // glance; the slot typing goes to has the border and a 1px outline, 2px as the `control`
    // recipe. ui-sdk marks the input of an invalid field, not its slots: they read the
    // field, over the states above.
    slot: [
      'relative flex h-12 w-12 min-w-0 items-center justify-center rounded-lg border border-control bg-surface text-heading-2 text-neutral tabular-nums',
      'transition-[border-color] duration-fast ease-out group-hover/otp:border-control-hover',
      'data-filled:border-control-hover',
      'data-active:border-focus data-active:outline-1 data-active:outline-focus data-active:outline-solid',
      '[[data-invalid]_&[data-active]]:outline-danger-focus [[data-invalid]_&[data-slot]]:border-danger',
      'data-disabled:cursor-not-allowed data-disabled:opacity-disabled',
      // The input's own caret is hidden: the empty slot typing goes to draws one, blinking
      // unless motion is reduced.
      'data-fake-caret:after:h-6 data-fake-caret:after:w-px data-fake-caret:after:bg-neutral',
      'motion-safe:data-fake-caret:after:animate-caret-blink',
    ],
    separator: "flex text-neutral-subtle [&_svg:not([class*='size-'])]:size-icon-md",
  },
});
