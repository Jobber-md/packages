import { tv } from '#/utils/tv.js';

export const fileDropzoneStyles = tv({
  slots: {
    // The frame: ui-sdk's drop zone. It takes input, so its dashed frame is the control
    // border, and it shows the focus of the button inside it.
    root: [
      'flex rounded-lg border border-dashed border-control bg-surface',
      'transition-[background-color,border-color] duration-fast ease-out hover:border-control-hover hover:bg-neutral-subtle-hover',
      'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid',
      'data-dragging:border-primary data-dragging:bg-primary-subtle',
      'data-invalid:border-danger data-invalid:has-focus-visible:outline-danger-focus',
      'data-disabled:pointer-events-none data-disabled:opacity-disabled',
    ],
    // The button that fills the zone: a click anywhere opens the picker.
    trigger:
      'flex w-full cursor-pointer flex-col items-center gap-2 px-4 py-6 text-center outline-none disabled:cursor-default',
    icon: 'flex text-neutral-subtle [&_svg]:size-icon-lg',
    title: 'text-md text-neutral',
    action: 'font-medium text-primary',
    hint: 'text-sm text-neutral-muted',
  },
});
