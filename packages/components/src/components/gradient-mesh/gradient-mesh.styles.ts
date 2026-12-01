import { tv } from '#/utils/tv.js';

/*
 * The mesh fills the viewport; its glows are sized and placed in vmax, so a phone and a wide
 * screen show the same picture, and stand partly off screen (the root clips them). At rest:
 * the brand's glow top left, the neighbouring hue's bottom right, the third top right, the
 * bottom left plain page. Each drifts with its own animation (theme.css, `mesh-drift-*`).
 */
const glow = 'absolute bg-mesh-glow motion-reduce:animate-none';

export const gradientMeshStyles = tv({
  slots: {
    root: 'pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-surface-page-brand contain-strict',
    brand: [
      glow,
      '-top-[22vmax] -left-[24vmax] h-[60vmax] w-[80vmax] animate-mesh-drift-1 [--mesh-glow:var(--bg-mesh-1)]',
    ],
    neighbour: [
      glow,
      '-right-[22vmax] -bottom-[20vmax] h-[60vmax] w-[75vmax] animate-mesh-drift-2 [--mesh-glow:var(--bg-mesh-2)]',
    ],
    depth: [
      glow,
      '-top-[18vmax] -right-[14vmax] h-[45vmax] w-[55vmax] animate-mesh-drift-3 [--mesh-glow:var(--bg-mesh-3)]',
    ],
  },
});
