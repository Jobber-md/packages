import type { MDXComponents } from 'mdx/types';

import { docElements } from '#/docs/doc-elements';

/** What `@next/mdx` draws a document's markdown with: `src/docs/doc-elements.tsx`. */
export function useMDXComponents(): MDXComponents {
  return docElements;
}
