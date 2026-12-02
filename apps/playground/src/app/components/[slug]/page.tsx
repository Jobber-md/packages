import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { findStory, stories } from '#/catalog/catalog';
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

export default function ComponentPage({ params }: PageProps<'/components/[slug]'>) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col px-4 py-10 lg:px-8">
      {/* The slug is read under <Suspense>, so a navigation shows the page's frame at once. */}
      <Suspense>
        {params.then(({ slug }) => {
          if (!findStory(slug)) {
            notFound();
          }

          return (
            <Suspense fallback={<ComponentWorkbenchFallback slug={slug} />}>
              <ComponentWorkbench slug={slug} />
            </Suspense>
          );
        })}
      </Suspense>
    </main>
  );
}
