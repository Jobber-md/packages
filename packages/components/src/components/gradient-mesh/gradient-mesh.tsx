import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';

import { gradientMeshStyles } from './gradient-mesh.styles.js';

const styles = gradientMeshStyles();

/**
 * A slow gradient mesh behind a whole page (a sign-in page): three soft glows
 * from the company's colour (--bg-mesh-*) drifting over --surface-page-brand. The colours keep
 * the page's lightness, so text on the page keeps its contrast on the mesh too.
 *
 * Fixed to the viewport, under the page's content: put it first inside a container that
 * isolates (`isolate`), or the container's own background covers it. Decorative, so hidden
 * from assistive technology and the pointer. CSS only and no hooks: server components render
 * it, nothing runs per frame, and with reduced motion it stands still.
 */
export function GradientMesh({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="gradient-mesh" aria-hidden className={cn(styles.root(), className)} {...props}>
      <div className={styles.brand()} />
      <div className={styles.neighbour()} />
      <div className={styles.depth()} />
    </div>
  );
}
