import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

/**
 * The trail, a `nav` landmark. Its name is the app's ("Path"), never an English default: the
 * page has other navigation, and a screen reader lists them by name. Its look is the app's CSS.
 */
export function Breadcrumb(
  props: ComponentProps<'nav'> & Look<'breadcrumb'> & { 'aria-label': string },
) {
  return <nav data-slot="breadcrumb" {...withLook('breadcrumb', props)} />;
}

export function BreadcrumbList(props: ComponentProps<'ol'>) {
  return <ol data-slot="breadcrumb-list" {...props} />;
}

export function BreadcrumbItem(props: ComponentProps<'li'>) {
  return <li data-slot="breadcrumb-item" {...props} />;
}

/** A link to an ancestor page; pass `render={<Link href="…" />}` for client routing. */
export function BreadcrumbLink({ render, ...props }: PartProps<'a'>) {
  return renderElement('a', mergeProps(props, { 'data-slot': 'breadcrumb-link' }), render);
}

/** The current page: not a link. */
export function BreadcrumbPage(props: ComponentProps<'span'>) {
  return <span data-slot="breadcrumb-page" aria-current="page" {...props} />;
}

export function BreadcrumbSeparator({ children, ...props }: ComponentProps<'li'>) {
  return (
    <li data-slot="breadcrumb-separator" role="presentation" aria-hidden="true" {...props}>
      {children ?? <span data-slot="breadcrumb-separator-icon" />}
    </li>
  );
}

/**
 * The pages left out of a long trail, in an item of its own: alone, a dot-dot-dot a screen
 * reader skips (the links around it say where it is); as a menu's trigger that lists them, a
 * button named by the trigger ("More pages"):
 *
 * ```tsx
 * <BreadcrumbItem>
 *   <Menu>
 *     <MenuTrigger render={<BreadcrumbEllipsis render={<button type="button" />} />} aria-label="More pages" />
 *     <MenuContent>…</MenuContent>
 *   </Menu>
 * </BreadcrumbItem>
 * ```
 *
 * Its slot is written last, so as a trigger's element it keeps its own and its look.
 */
export function BreadcrumbEllipsis({ render, children, ...props }: PartProps<'span'>) {
  return renderElement(
    'span',
    mergeProps(render ? {} : { 'aria-hidden': true }, props, {
      'data-slot': 'breadcrumb-ellipsis',
      children: children ?? <span data-slot="breadcrumb-ellipsis-icon" aria-hidden />,
    }),
    render,
  );
}
