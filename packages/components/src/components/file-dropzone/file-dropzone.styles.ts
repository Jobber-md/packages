import { tv } from '#/utils/tv.js';

export const fileDropzoneStyles = tv({
  slots: {
    // The frame: ui-sdk's drop zone. It takes input, so its dashed frame is the control
    // border, and it shows the focus of the button inside it.
    // What a project may set: --file-dropzone-radius (--radius-lg otherwise).
    root: [
      'flex border border-dashed border-control bg-surface',
      'rounded-(--ui-file-dropzone-r) [--ui-file-dropzone-r:var(--file-dropzone-radius,theme(--radius-lg))]',
      'transition-[background-color,border-color] duration-fast ease-out hover:border-control-hover hover:bg-neutral-subtle-hover',
      'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid',
      'data-dragging:border-primary data-dragging:bg-primary-subtle',
      // A drag it won't take (a type `accept` rules out, too many files): red, not the welcome.
      'data-drag-reject:border-danger data-drag-reject:bg-danger-subtle',
      // Invalid by its own `invalid` or by the Field around it (the trigger's aria-invalid).
      'data-invalid:border-danger data-invalid:has-focus-visible:outline-danger-focus',
      'has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]]:has-focus-visible:outline-danger-focus',
      'data-disabled:pointer-events-none data-disabled:opacity-disabled',
    ],
    // The button that fills the zone: a click anywhere opens the picker. What a project may
    // set: --file-dropzone-padding (both sides; 24px by 16px by --density otherwise).
    trigger: [
      'flex w-full cursor-pointer flex-col items-center gap-2 text-center outline-none disabled:cursor-default',
      'px-(--ui-file-dropzone-px) [--ui-file-dropzone-px:var(--file-dropzone-padding,calc(--spacing(4)*var(--density)))]',
      'py-(--ui-file-dropzone-py) [--ui-file-dropzone-py:var(--file-dropzone-padding,calc(--spacing(6)*var(--density)))]',
    ],
    icon: 'flex text-neutral-subtle [&_svg]:size-icon-lg',
    title: 'text-md text-neutral',
    action: 'font-medium text-primary',
    hint: 'text-sm text-neutral-muted',
  },
});
