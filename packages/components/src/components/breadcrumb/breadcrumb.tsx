import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { ChevronRightIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { cn, mergeClass } from '#/utils/cn.js';

import { breadcrumbStyles } from './breadcrumb.styles.js';

const styles = breadcrumbStyles();

/**
 * The trail, a `nav` landmark. Its name is the app's ("Path"), never an English default: the
 * page has other navigation, and a screen reader lists them by name.
 */
export function Breadcrumb(props: ComponentProps<'nav'> & { 'aria-label': string }) {
  return <nav data-slot="breadcrumb" {...props} />;
}

export function BreadcrumbList({ className, ...props }: ComponentProps<'ol'>) {
  return <ol data-slot="breadcrumb-list" className={cn(styles.list(), className)} {...props} />;
}

export function BreadcrumbItem({ className, ...props }: ComponentProps<'li'>) {
  return <li data-slot="breadcrumb-item" className={cn(styles.item(), className)} {...props} />;
}

/** A link to an ancestor page; pass `render={<Link href="…" />}` for client routing. */
export function BreadcrumbLink({ className, render, ...props }: PartProps<'a'>) {
  return renderElement(
    'a',
    mergeProps({ 'data-slot': 'breadcrumb-link' }, props, {
      className: mergeClass(styles.link(), className),
    }),
    render,
  );
}

/** The current page: not a link. */
export function BreadcrumbPage({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn(styles.page(), className)}
      {...props}
    />
  );
}

export function BreadcrumbSeparator({ className, children, ...props }: ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn(styles.separator(), className)}
      {...props}
    >
      {children ?? <ChevronRightIcon />}
    </li>
  );
}
