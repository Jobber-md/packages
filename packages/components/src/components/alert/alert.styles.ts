import { tv } from '#/utils/tv.js';

export const alertStyles = tv({
  slots: {
    // A container: whether the actions fit beside the text depends on the alert's width, not
    // the screen's (one in a narrow card on a wide screen drops them under it too).
    root: [
      '@container/alert flex flex-wrap items-start gap-2 text-md',
      // What a project may set: --alert-padding (both sides; 8px by 12px by --density
      // otherwise) and --alert-radius (--radius-md otherwise).
      'px-(--ui-alert-px) [--ui-alert-px:var(--alert-padding,calc(--spacing(3)*var(--density)))]',
      'py-(--ui-alert-py) [--ui-alert-py:var(--alert-padding,calc(--spacing(2)*var(--density)))]',
      'rounded-(--ui-alert-r) [--ui-alert-r:var(--alert-radius,theme(--radius-md))]',
      '[&>svg]:mt-0.5 [&>svg]:size-icon-md [&>svg]:shrink-0',
    ],
    // Wide enough for a line of text: past that, actions beside it drop under it.
    body: 'flex min-w-48 flex-1 flex-col gap-1',
    title: 'text-md font-medium',
    // Beside the text, a small button (32px) lines up with its first line (20px) and adds no
    // height. In an alert narrower than 28rem a button or two drop under the text, so there
    // they keep their room.
    actions: 'flex flex-wrap items-center gap-2 @md/alert:[[data-slot=alert]>&]:-my-1.5',
  },
  variants: {
    tone: {
      neutral: { root: 'bg-neutral-subtle text-neutral-muted' },
      primary: { root: 'bg-primary-subtle text-primary' },
      info: { root: 'bg-info-subtle text-info' },
      success: { root: 'bg-success-subtle text-success' },
      warning: { root: 'bg-warning-subtle text-warning' },
      danger: { root: 'bg-danger-subtle text-danger' },
    },
  },
  defaultVariants: { tone: 'neutral' },
});
