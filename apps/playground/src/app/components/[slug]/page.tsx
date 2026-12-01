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

// The slug is read under <Suspense>, so a navigation shows the page's frame at once.
async function ComponentStory({ params }: Pick<PageProps<'/components/[slug]'>, 'params'>) {
  const { slug } = await params;

  if (!findStory(slug)) {
    notFound();
  }

  return (
    // The values are in the address, read on the client: the shell has the first ones.
    <Suspense fallback={<ComponentWorkbenchFallback slug={slug} />}>
      <ComponentWorkbench slug={slug} />
    </Suspense>
  );
}

export default function ComponentPage({ params }: PageProps<'/components/[slug]'>) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col px-4 py-10 lg:px-8">
      <Suspense>
        <ComponentStory params={params} />
      </Suspense>
    </main>
  );
}
