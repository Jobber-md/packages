'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { ComponentProps } from 'react';

import { cn, mergeClass } from '#/utils/cn.js';

import { contents } from './contents.core.js';
import type { ContentsOptions } from './contents.core.js';
import { contentsStyles } from './contents.styles.js';

const styles = contentsStyles();

/** The nav's name: its title's id (`aria-labelledby`), or an `aria-label`. */
export type ContentsName = { 'aria-label': string } | { 'aria-labelledby': string };

export type ContentsProps = ContentsOptions & PartProps<'nav'> & ContentsName;

/**
 * A page's contents: a link to each of its headings, the one being read marked as you
 * scroll (contents.core.ts says how). The headings are the page's, each with an `id`; the
 * contents only point at them, so they can stand anywhere: beside an article, above it.
 *
 * ```tsx
 * <Contents aria-labelledby="contents-title">
 *   <ContentsTitle id="contents-title">On this page</ContentsTitle>
 *   <ContentsLink href="#setup">Setup</ContentsLink>
 *   <ContentsLink href="#accounts" level={3}>Accounts</ContentsLink>
 * </Contents>
 * ```
 *
 * Name it with `aria-label` or `aria-labelledby`: a page may have more than one `<nav>`.
 * Where it goes on a phone (folded above the article, in a drawer) is the page's choice.
 */
export function Contents({ offset, className, ...props }: ContentsProps) {
  const handle = usePrimitive(contents, { offset });

  return usePart(
    handle,
    'root',
    {},
    { ...props, className: mergeClass(styles.root(), className) },
    'nav',
  );
}

/** What the contents are called, seen above the links; give it an `id` for `aria-labelledby`. */
export function ContentsTitle({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="contents-title" className={cn(styles.title(), className)} {...props} />;
}

export interface ContentsLinkProps extends Omit<PartProps<'a'>, 'href'> {
  /** The heading's id, as `#id`. */
  href: `#${string}`;
  /** The heading's level: 2 (the default), or 3, indented under its h2. */
  level?: 2 | 3 | undefined;
}

/** A link to one heading; `aria-current="location"` while it is the one being read. */
export function ContentsLink({ href, level, className, ...props }: ContentsLinkProps) {
  return usePart(
    contents,
    'link',
    { value: href },
    { ...props, href, className: mergeClass(styles.link({ level }), className) },
    'a',
  );
}
