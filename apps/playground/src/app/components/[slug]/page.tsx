import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { findStory, stories } from '#/catalog/catalog';
import { DocContents } from '#/docs/doc-contents';
import { exampleFor } from '#/docs/doc-example';
import { DocHashScroll } from '#/docs/doc-hash-scroll';
import { findDoc } from '#/docs/docs';
import { cn } from '#/lib/cn';
import { ComponentWorkbench, ComponentWorkbenchFallback } from '#/workbench/component-workbench';

export function generateStaticParams() {
  return stories.map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/components/[slug]'>): Promise<Metadata> {
  const { slug } = await params;

  return {
    title: findStory(slug)?.name ?? 'Not found',
  };
}

/**
 * A component's page: its workbench, and under it its document if it has one
 * (`src/catalog/docs/<slug>.mdx`), with the document's contents beside it on a wide screen.
 */
async function ComponentPageBody({ slug }: { slug: string }) {
  if (!findStory(slug)) {
    notFound();
  }

  const doc = await findDoc(slug);

  return (
    <div className={cn('mx-auto flex w-full gap-10', doc ? 'max-w-7xl' : 'max-w-6xl')}>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <Suspense fallback={<ComponentWorkbenchFallback slug={slug} />}>
          <ComponentWorkbench slug={slug} />
        </Suspense>

        {doc ? (
          <article className="flex flex-col gap-4">
            <doc.Content components={{ Example: exampleFor(slug) }} />
          </article>
        ) : null}
      </div>

      {doc ? <DocContents headings={doc.headings} /> : null}
      {doc ? <DocHashScroll /> : null}
    </div>
  );
}

export default function ComponentPage({ params }: PageProps<'/components/[slug]'>) {
  return (
    <main className="flex w-full flex-col px-4 py-10 lg:px-8">
      {/* The slug is read under <Suspense>, so a navigation shows the page's frame at once. */}
      <Suspense>
        {params.then(({ slug }) => (
          <ComponentPageBody slug={slug} />
        ))}
      </Suspense>
    </main>
  );
}
