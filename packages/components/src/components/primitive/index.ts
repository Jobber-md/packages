/*
 * How a part of ui-sdk's renders, for an app's own parts built the same way: `renderElement`
 * renders the part's element, or the caller's `render` element with the part's props merged
 * in (`mergeProps`), and `PartProps` is an element's props with `render`.
 *
 *   export function Tile({ className, render, ...props }: PartProps<'a'>) {
 *     return renderElement(
 *       'a',
 *       mergeProps({ 'data-slot': 'tile' }, props, { className: mergeClass(styles.root(), className) }),
 *       render,
 *     );
 *   }
 */
export { mergeProps, renderElement } from '@ui-sdk/react/primitive';
export type { PartProps } from '@ui-sdk/react/primitive';
