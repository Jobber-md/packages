'use client';

import { useSearchParams } from 'next/navigation';

import { findStory } from '#/catalog/catalog';
import { valuesFromParams } from '#/catalog/controls';

// By slug, as ComponentWorkbench: a story carries functions, which can't cross from the server page.
export function BareStory({ slug }: { slug: string }) {
  const params = useSearchParams();
  const story = findStory(slug);

  return story ? story.render(valuesFromParams(story.controls, params)) : null;
}
