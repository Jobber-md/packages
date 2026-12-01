import { tv } from '#/utils/tv.js';

export const sliderStyles = tv({
  slots: {
    root: 'flex w-full touch-none flex-col gap-2 select-none data-disabled:opacity-disabled',
    value: 'text-sm text-neutral-muted tabular-nums',
    control: [
      'flex w-full items-center py-2',
      'data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col data-[orientation=vertical]:px-2 data-[orientation=vertical]:py-0',
    ],
    track: [
      'relative h-1.5 w-full rounded-full bg-neutral-subtle',
      'data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5',
    ],
    indicator: [
      'rounded-full bg-primary',
      'data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full',
    ],
    // The focus outline goes on the thumb: the focused element is the hidden input inside it.
    thumb: [
      'size-4 rounded-full border-2 border-primary bg-surface shadow-raised outline-none',
      'transition-[scale] duration-fast ease-out',
      'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus has-[:focus-visible]:outline-solid',
      // ui-sdk has no invalid mark on the thumb: it reads the field's.
      'in-data-invalid:has-[:focus-visible]:outline-danger-focus',
      'active:scale-110 data-dragging:scale-110',
      'data-disabled:cursor-not-allowed',
    ],
  },
});
