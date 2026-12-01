import { tv } from '#/utils/tv.js';

/*
 * A frame and its panels: a grey band around white panels, with concentric corners at any
 * roundness of the company. The panel takes the theme's --radius-xl, the frame that plus its
 * own inset (--frame-inset, 4 px): a frame with another inset sets the variable, not `p-*`.
 */
export const frameStyles = tv({
  slots: {
    root: [
      '[--frame-inset:--spacing(1)]',
      'rounded-[calc(var(--radius-xl)+var(--frame-inset))] border bg-surface-page p-(--frame-inset)',
    ],
    panel: 'rounded-xl border bg-surface',
  },
});
