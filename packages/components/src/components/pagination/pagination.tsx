'use client';

import * as Headless from '@ui-sdk/react/pagination';
import type { ComponentProps, ReactNode } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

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
 *
 * Its look is the app's CSS, by ui-sdk's slots and states.
 */
export function Pagination({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.Pagination>> & Look<'pagination'>) {
  return (
    <Headless.Pagination {...defined(withLook('pagination', props))}>
      {children ?? <PaginationList />}
    </Headless.Pagination>
  );
}

/** The links in a row: without children Previous, the pages with their gaps, and Next. */
export function PaginationList({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.PaginationList>>) {
  return (
    <Headless.PaginationList {...defined(props)}>
      {children ??
        (({ items }) => (
          <>
            <Headless.PaginationItem>
              <PaginationPrevious />
            </Headless.PaginationItem>
            {items.map((item) => (
              <Headless.PaginationItem key={item}>
                {typeof item === 'number' ? <PaginationLink page={item} /> : <PaginationEllipsis />}
              </Headless.PaginationItem>
            ))}
            <Headless.PaginationItem>
              <PaginationNext />
            </Headless.PaginationItem>
          </>
        ))}
    </Headless.PaginationList>
  );
}

/** A page's link: its number unless children say otherwise. */
export function PaginationLink(props: Loose<ComponentProps<typeof Headless.PaginationLink>>) {
  return <Headless.PaginationLink {...defined(props)} />;
}

/**
 * Back and Next take their label as children ("Previous" and "Next" by default): a chevron
 * beside it, the label hidden on a phone, where it still names the link.
 */
export type PaginationStepProps = Loose<
  Omit<ComponentProps<typeof Headless.PaginationPrevious>, 'children'>
> & {
  children?: ReactNode;
};

/** "Back": a chevron before its label. */
export function PaginationPrevious({ children = 'Previous', ...props }: PaginationStepProps) {
  return (
    <Headless.PaginationPrevious {...defined(props)}>
      <span data-slot="pagination-previous-icon" aria-hidden />
      <span data-slot="pagination-step-label">{children}</span>
    </Headless.PaginationPrevious>
  );
}

/** "Next": its label, then a chevron. */
export function PaginationNext({ children = 'Next', ...props }: PaginationStepProps) {
  return (
    <Headless.PaginationNext {...defined(props)}>
      <span data-slot="pagination-step-label">{children}</span>
      <span data-slot="pagination-next-icon" aria-hidden />
    </Headless.PaginationNext>
  );
}

/** Pages left out between two links; hidden from screen readers. */
export function PaginationEllipsis({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.PaginationEllipsis>>) {
  return (
    <Headless.PaginationEllipsis {...defined(props)}>
      {children ?? <span data-slot="pagination-ellipsis-icon" aria-hidden />}
    </Headless.PaginationEllipsis>
  );
}
