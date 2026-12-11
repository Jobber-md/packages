import type { MDXContent } from 'mdx/types';
import type { ComponentType } from 'react';

import { headingsOf } from './headings';
import type { DocHeading } from './headings';

/*
 * A component's document and its examples, found by Turbopack's `import.meta.glob` rather than
 * listed: a file in `src/catalog/docs/` or `src/catalog/examples/<slug>/` is on its page by being
 * there. The sources come as strings (`?raw`, a text rule in next.config.ts), so an edit to a
 * file shows on its page as a component's does. Server-only: the page reads it.
 */
const documents = import.meta.glob<MDXContent>('../catalog/docs/*.mdx', { import: 'default' });

const documentSources = import.meta.glob<string>('../catalog/docs/*.mdx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const examples = import.meta.glob<ComponentType>('../catalog/examples/*/*.tsx', {
  import: 'default',
});

const exampleSources = import.meta.glob<string>('../catalog/examples/*/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export interface ComponentDoc {
  Content: MDXContent;
  headings: DocHeading[];
}

/** A component's document, `src/catalog/docs/<slug>.mdx`, with its headings; `null` without one. */
export async function findDoc(slug: string): Promise<ComponentDoc | null> {
  const key = `../catalog/docs/${slug}.mdx`;
  const load = documents[key];
  const source = documentSources[key];

  if (!load || source === undefined) {
    return null;
  }

  return { Content: await load(), headings: headingsOf(source) };
}

export interface ComponentExample {
  Example: ComponentType;
  /** The file as it is, but its `'use client'`: what an app would write. */
  source: string;
}

/** An example of a component's document, `src/catalog/examples/<slug>/<id>.tsx`. */
export async function findExample(slug: string, id: string): Promise<ComponentExample> {
  const key = `../catalog/examples/${slug}/${id}.tsx`;
  const load = examples[key];
  const source = exampleSources[key];

  // A wrong id in a document is a mistake of its author's, so it fails the page, not hides.
  if (!load || source === undefined) {
    throw new Error(`No example "${id}" for ${slug}: add src/catalog/examples/${slug}/${id}.tsx.`);
  }

  return {
    Example: await load(),
    source: source.replace(/^'use client';\s*/, '').trimEnd(),
  };
}
