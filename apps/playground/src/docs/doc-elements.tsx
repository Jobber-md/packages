import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import { isValidElement } from 'react';
import type { ReactNode } from 'react';

import { TextLink } from '@jobber-space/components/text-link';

import { WorkbenchCode } from '#/workbench/workbench-code';

import { headingId, textOf } from './headings';

/** The code of a fence (`<pre><code>…</code></pre>`): the text of its one `code`. */
function fenceCode(children: ReactNode): string {
  return isValidElement<{ children?: ReactNode }>(children)
    ? textOf(children.props.children).trimEnd()
    : textOf(children).trimEnd();
}

/*
 * How a document's markdown draws: in the theme's type and text roles, so light, dark and the
 * company colour need no CSS of their own, and a fence is the workbench's code block. The
 * headings take their ids from their text (`headingId`), as the contents beside them do; a
 * heading clears the bar over the page when a link of the contents scrolls to it.
 */
export const docElements: MDXComponents = {
  h2: ({ children }) => (
    <h2 id={headingId(textOf(children))} className="mt-6 scroll-mt-20 text-heading-2 text-neutral">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 id={headingId(textOf(children))} className="mt-2 scroll-mt-20 text-heading-3 text-neutral">
      {children}
    </h3>
  ),
  p: ({ children }) => <p className="max-w-prose text-body text-neutral-muted">{children}</p>,
  ul: ({ children }) => (
    <ul className="flex max-w-prose list-disc flex-col gap-1 pl-5 text-body text-neutral-muted">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="flex max-w-prose list-decimal flex-col gap-1 pl-5 text-body text-neutral-muted">
      {children}
    </ol>
  ),
  strong: ({ children }) => <strong className="font-semibold text-neutral">{children}</strong>,
  // A link within the playground goes through Next's, so it navigates without a reload.
  a: ({ href = '', children }) =>
    href.startsWith('/') ? (
      <TextLink render={<Link href={href} />}>{children}</TextLink>
    ) : (
      <TextLink href={href}>{children}</TextLink>
    ),
  code: ({ children }) => (
    <code className="rounded-sm bg-surface-muted px-1 py-0.5 font-mono text-sm text-neutral">
      {children}
    </code>
  ),
  pre: ({ children }) => <WorkbenchCode label="the code" code={fenceCode(children)} />,
};
