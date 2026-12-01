import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { pageHeaderStyles } from './page-header.styles.js';

/*
 * The top of a page: its title (the page's one <h1>), a description, a line
 * of status above the title, and actions on the right. No hooks: server and
 * client components both render it.
 *
 *   <PageHeader>
 *     <PageHeaderTitle>Tests</PageHeaderTitle>
 *     <PageHeaderDescription>Tests to assign…</PageHeaderDescription>
 *   </PageHeader>
 *
 *   <PageHeader>
 *     <PageHeaderMeta><Badge>Published</Badge></PageHeaderMeta>
 *     <PageHeaderTitle>Customer care</PageHeaderTitle>
 *     <PageHeaderActions><Button>Publish</Button></PageHeaderActions>
 *   </PageHeader>
 *
 *   <PageHeader appearance="brand">
 *     <PageHeaderTitle>Help</PageHeaderTitle>
 *     <PageHeaderBody>
 *       <InputGroup surface="brand">…</InputGroup>
 *       <ChipGroup surface="brand">…</ChipGroup>
 *     </PageHeaderBody>
 *   </PageHeader>
 */

const styles = pageHeaderStyles();

export interface PageHeaderProps
  extends ComponentProps<'header'>, VariantProps<typeof pageHeaderStyles> {}

/**
 * The block; `size="lg"` for a page's own big title (the home page, a test),
 * `layout="stacked"` for a page with many actions: under the title until the
 * header is wide; `appearance="brand"` for the strip in the company's colour, with a
 * PageHeaderBody under the title.
 */
export function PageHeader({ size, layout, appearance, className, ...props }: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      data-size={size ?? 'md'}
      data-layout={layout ?? 'inline'}
      data-appearance={appearance ?? 'plain'}
      className={cn(pageHeaderStyles({ layout, appearance }).root(), className)}
      {...props}
    />
  );
}

/** The page's title: wraps evenly, never widens the page. */
export function PageHeaderTitle({ className, children, ...props }: ComponentProps<'h1'>) {
  return (
    <h1 data-slot="page-header-title" className={cn(styles.title(), className)} {...props}>
      {children}
    </h1>
  );
}

/** What the page is for, under the title. */
export function PageHeaderDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="page-header-description"
      className={cn(styles.description(), className)}
      {...props}
    />
  );
}

/** A line above the title: a status badge, a date, "unpublished changes". */
export function PageHeaderMeta({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="page-header-meta" className={cn(styles.meta(), className)} {...props} />;
}

/** Under the text, the whole width: a brand header's search and chips. */
export function PageHeaderBody({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="page-header-body" className={cn(styles.body(), className)} {...props} />;
}

/** The page's actions: on the right beside the text, under it on a phone. */
export function PageHeaderActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="page-header-actions" className={cn(styles.actions(), className)} {...props} />
  );
}
