import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { pageColumnsStyles } from './page-columns.styles.js';

/*
 * A page's two columns, part by part: what the page is for in the main one,
 * what is beside it in the side one. No hooks, so server components render it, and the
 * page's layout stays in its `page.tsx`.
 *
 *   <PageColumns>
 *     <PageMain>…next step, review, courses…</PageMain>
 *     <PageAside>…deadlines, facts, updates…</PageAside>
 *   </PageColumns>
 *
 * Two columns once the content column is 50rem wide; narrower, one, in the markup's order
 * (`page-columns.styles.ts`). Plain `div`s: a column is layout, not a landmark.
 */

const styles = pageColumnsStyles();

type PageColumnsPartProps = Loose<PartProps<'div'>>;

export function PageColumns({ className, render, ...props }: PageColumnsPartProps) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'page-columns' }, props, {
      className: mergeClass(styles.root(), className),
    }),
    render,
  );
}

/** The main column: what the page is for. */
export function PageMain({ className, render, ...props }: PageColumnsPartProps) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'page-main' }, props, {
      className: mergeClass(styles.column(), className),
    }),
    render,
  );
}

/** The column beside it, at most 22rem: what goes with it. */
export function PageAside({ className, render, ...props }: PageColumnsPartProps) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'page-aside' }, props, {
      className: mergeClass(styles.column(), className),
    }),
    render,
  );
}
