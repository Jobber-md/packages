import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { findStory, stories } from '#/catalog/catalog';
import { BareStory } from '#/workbench/bare-story';

export function generateStaticParams() {
  return stories.map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({ params }: PageProps<'/bare/[slug]'>): Promise<Metadata> {
  const { slug } = await params;

  return { title: findStory(slug)?.name ?? 'Not found' };
}

/** A component's story with no look at all, in the state its address says, as on its own page. */
export default function BarePage({ params }: PageProps<'/bare/[slug]'>) {
  return (
    <main>
      <Suspense>
        {params.then(({ slug }) => {
          if (!findStory(slug)) {
            notFound();
          }

          return <BareStory slug={slug} />;
        })}
      </Suspense>
    </main>
  );
}
