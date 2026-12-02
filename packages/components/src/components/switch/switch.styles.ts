import { tv } from '#/utils/tv.js';

/**
 * The design's settings switch: a 36 × 20 track in the control border's colour,
 * the primary colour when on, a 16px knob lifted by the segment shadow. Under 44px, so a tap
 * within 44px of it counts on a touch screen: the label beside it isn't always next to it
 * (a horizontal Field puts it across the row).
 */
export const switchStyles = tv({
  slots: {
    root: [
      'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-control p-0.5',
      'tap-target',
      'transition-[background-color] duration-fast ease-out',
      'data-checked:bg-primary',
      'data-disabled:cursor-not-allowed data-disabled:opacity-disabled',
      'focus-ring',
      'data-invalid:focus-visible:outline-danger-focus',
    ],
    // The thumb slides to the checked end (mirrored in RTL). With reduced motion
    // the duration is 0 and it jumps; the track's colour change still marks the state.
    thumb: [
      'size-4 rounded-full bg-surface shadow-raised transition-[translate] duration-normal ease-out',
      'data-checked:translate-x-4 rtl:data-checked:-translate-x-4',
    ],
  },
});
