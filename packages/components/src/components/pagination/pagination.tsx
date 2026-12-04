'use client';

import * as Sdk from '@ui-sdk/react/pagination';
import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { paginationStyles } from './pagination.styles.js';

const styles = paginationStyles();

export { createPaginationController, PaginationItem } from '@ui-sdk/react/pagination';
export type { PaginationController } from '@ui-sdk/react/pagination';

/**
 * Give it an `aria-label` naming what is paged.
 *
 * Page links on ui-sdk. The root holds the page and how many there are (`page` and
 * `pageCount`, or `total` and `pageSize`); with `getHref` every part is a link, and a
 * router's link goes in `render`. Without children it draws its list: Previous, the pages
 * with an ellipsis for each gap, Next.
 *
 * ```tsx
 * <Pagination aria-label="Pages" page={page} pageCount={12} getHref={(to) => `?page=${to}`} />
 * ```
 *
 * A list of one's own takes the pages to show as a function, `items`: numbers, and
 * `'ellipsis-start'` / `'ellipsis-end'` for the gaps, always as many entries, so nothing
 * moves under the pointer.
 *
 * ```tsx
 * <Pagination aria-label="Pages" page={page} pageCount={12} getHref={(to) => `?page=${to}`}>
 *   <PaginationList>
 *     {({ items }) => (
 *       <>
 *         <PaginationItem><PaginationPrevious>Back</PaginationPrevious></PaginationItem>
 *         {items.map((item) => (
 *           <PaginationItem key={item}>
 *             {typeof item === 'number' ? <PaginationLink page={item} /> : <PaginationEllipsis />}
 *           </PaginationItem>
 *         ))}
 *         <PaginationItem><PaginationNext>Next</PaginationNext></PaginationItem>
 *       </>
 *     )}
 *   </PaginationList>
 * </Pagination>
 * ```
 *
 * The current page's link carries `aria-current="page"` and `data-current`; a step at
 * its end `aria-disabled` and `data-disabled`, and as a link it loses its address and
 * leaves the tab order. Functions don't cross from a server component: a server list
 * renders a client component of its own around it.
 */
export function Pagination({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.Pagination>>) {
  return (
    <Sdk.Pagination {...defined(props)} className={mergeClass(styles.root(), className)}>
      {children ?? <PaginationList />}
    </Sdk.Pagination>
  );
}

/** The links in a row: without children Previous, the pages with their gaps, and Next. */
export function PaginationList({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.PaginationList>>) {
  return (
    <Sdk.PaginationList {...defined(props)} className={mergeClass(styles.list(), className)}>
      {children ??
        (({ items }) => (
          <>
            <Sdk.PaginationItem>
              <PaginationPrevious />
            </Sdk.PaginationItem>
            {items.map((item) => (
              <Sdk.PaginationItem key={item}>
                {typeof item === 'number' ? <PaginationLink page={item} /> : <PaginationEllipsis />}
              </Sdk.PaginationItem>
            ))}
            <Sdk.PaginationItem>
              <PaginationNext />
            </Sdk.PaginationItem>
          </>
        ))}
    </Sdk.PaginationList>
  );
}

/** A page's link: its number unless children say otherwise. */
export function PaginationLink({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.PaginationLink>>) {
  return (
    <Sdk.PaginationLink {...defined(props)} className={mergeClass(styles.link(), className)} />
  );
}

/**
 * Back and Next take their label as children ("Previous" and "Next" by default): a chevron
 * beside it, the label hidden on a phone, where it still names the link.
 */
export type PaginationStepProps = Loose<
  Omit<ComponentProps<typeof Sdk.PaginationPrevious>, 'children'>
> & {
  children?: ReactNode;
};

const stepClass = cn(styles.link(), styles.step());

/** "Back": a chevron before its label. */
export function PaginationPrevious({
  className,
  children = 'Previous',
  ...props
}: PaginationStepProps) {
  return (
    <Sdk.PaginationPrevious {...defined(props)} className={mergeClass(stepClass, className)}>
      <ChevronLeftIcon aria-hidden />
      <span className="max-sm:sr-only">{children}</span>
    </Sdk.PaginationPrevious>
  );
}

/** "Next": its label, then a chevron. */
export function PaginationNext({ className, children = 'Next', ...props }: PaginationStepProps) {
  return (
    <Sdk.PaginationNext {...defined(props)} className={mergeClass(stepClass, className)}>
      <span className="max-sm:sr-only">{children}</span>
      <ChevronRightIcon aria-hidden />
    </Sdk.PaginationNext>
  );
}

/** Pages left out between two links; hidden from screen readers. */
export function PaginationEllipsis({
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.PaginationEllipsis>>) {
  return (
    <Sdk.PaginationEllipsis
      {...defined(props)}
      className={mergeClass(styles.ellipsis(), className)}
    >
      {children ?? <EllipsisIcon aria-hidden />}
    </Sdk.PaginationEllipsis>
  );
}
