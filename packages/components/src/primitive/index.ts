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
 *
 * And what the kit builds its own components on, for an app's component that ui-sdk doesn't
 * ship (a stepper, a transfer list), as `sidebarNav` and `sortable` are: `definePrimitive` its
 * state, keys and parts without React, `usePrimitive` and `createParts` / `usePart` its React
 * parts, `createController` to drive it from outside, `createChange` the details of a change,
 * and the behaviours `createRovingFocus`, `createTypeahead` and `bindPanel`. The ui-sdk skill
 * and its core docs (`@ui-sdk/core/docs/core.md`) describe each.
 */
export {
  bindPanel,
  createChange,
  createController,
  createRovingFocus,
  createTypeahead,
  definePrimitive,
} from '@ui-sdk/core';
export {
  createParts,
  mergeProps,
  renderElement,
  usePart,
  usePrimitive,
} from '@ui-sdk/react/primitive';
export type { ChangeDetails } from '@ui-sdk/core';
export type { PartProps, Parts, PrimitiveHandle } from '@ui-sdk/react/primitive';
