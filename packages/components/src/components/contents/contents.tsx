'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

import { contents } from './contents.primitive.js';
import type { ContentsOptions } from './contents.primitive.js';

/** The nav's name: its title's id (`aria-labelledby`), or an `aria-label`. */
export type ContentsName = { 'aria-label': string } | { 'aria-labelledby': string };

export type ContentsProps = ContentsOptions & PartProps<'nav'> & Look<'contents'> & ContentsName;

/**
 * A page's contents: a link to each of its headings, the one being read marked as you
 * scroll (contents.primitive.ts says how). The headings are the page's, each with an `id`; the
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
 * Where it goes on a phone (folded above the article, in a drawer) is the page's choice. Its
 * look is the app's CSS, by the links' `data-level` and `aria-current`.
 */
export function Contents({ offset, ...props }: ContentsProps) {
  const handle = usePrimitive(contents, { offset });

  return usePart(handle, 'root', {}, withLook('contents', props), 'nav');
}

/** What the contents are called, seen above the links; give it an `id` for `aria-labelledby`. */
export function ContentsTitle(props: ComponentProps<'p'>) {
  return <p data-slot="contents-title" {...props} />;
}

export interface ContentsLinkProps extends Omit<PartProps<'a'>, 'href'> {
  /** The heading's id, as `#id`. */
  href: `#${string}`;
  /** The heading's level: 2 (the default), or 3, indented under its h2. */
  level?: 2 | 3 | undefined;
}

/** A link to one heading; `aria-current="location"` while it is the one being read. */
export function ContentsLink({ href, level = 2, ...props }: ContentsLinkProps) {
  // A data attribute isn't one of an element's props in React's types, so it comes in a spread.
  const look = { 'data-level': level };

  return usePart(contents, 'link', { value: href }, { ...props, href, ...look }, 'a');
}
