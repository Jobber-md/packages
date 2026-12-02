import { createHighlighter } from '@tanstack/highlight/core';
import type { HighlightTokenClass } from '@tanstack/highlight/core';
import { tsx } from '@tanstack/highlight/languages/tsx';

/*
 * The code blocks' colours: TanStack Highlight splits the JSX into tokens, and each token class
 * takes a text role of the theme, so light, dark and the company colour need no CSS of their own.
 * Only TSX is registered: the import line and every story's code are TSX.
 */
export const highlighter = createHighlighter({ languages: [tsx] });

export const tokenClasses: Partial<Record<HighlightTokenClass, string>> = {
  keyword: 'text-primary',
  command: 'text-primary',
  tag: 'text-info',
  type: 'text-info',
  function: 'text-info',
  attr: 'text-warning',
  property: 'text-warning',
  string: 'text-success',
  number: 'text-danger',
  literal: 'text-danger',
  comment: 'text-neutral-subtle italic',
  meta: 'text-neutral-muted',
  operator: 'text-neutral-muted',
};
