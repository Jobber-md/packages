'use client';

import Link from 'next/link';

import { Badge } from '@jobber-space/components/badge';
import { LinkOverlay, LinkOverlayLink } from '@jobber-space/components/link-overlay';

import { componentHref, stories, storiesByCategory } from '#/catalog/catalog';
import type { StoryEntry } from '#/catalog/story';

import { StoryPreview } from './story-preview';

/** The props a story's controls change, by name: `variant · tone · size`. */
function propNames(story: StoryEntry) {
  return Object.entries(story.controls)
    .filter(([, control]) => control.kind !== 'text')
    .map(([name]) => name);
}

function StoryCard({ story }: { story: StoryEntry }) {
  return (
    <li className="flex min-w-0">
      <LinkOverlay
        render={<article />}
        className="group flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-neutral bg-surface transition-[border-color,box-shadow] hover:border-control-hover hover:shadow-raised"
      >
        <StoryPreview story={story} />
        <div className="flex flex-1 flex-col gap-2 p-4">
          <h3 className="text-md font-semibold text-neutral group-hover:text-primary">
            <LinkOverlayLink render={<Link href={componentHref(story.slug)} />}>
              {story.name}
            </LinkOverlayLink>
          </h3>
          <p className="line-clamp-2 text-sm text-neutral-muted">{story.about}</p>
          <ul className="mt-auto flex flex-wrap gap-1 pt-1" aria-label="Props">
            {propNames(story).map((name) => (
              <li key={name}>
                <Badge className="font-mono">{name}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </LinkOverlay>
    </li>
  );
}

const groups = storiesByCategory();

/** The index: every component by category; the bar's search finds one. */
export function ComponentIndex() {
  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-4">
        <p className="font-mono text-sm text-primary">@jobber-space/components</p>
        <h1 className="text-heading-1 text-neutral">The kit, a component at a time</h1>
        <p className="max-w-2xl text-body text-neutral-muted">
          Every component on invented data. Open one to switch its variants and copy its JSX; the
          address keeps what you picked.
        </p>
        <p className="flex gap-4 text-sm text-neutral-muted">
          <span>
            <span className="font-semibold text-neutral">{stories.length}</span> components
          </span>
        </p>
      </header>

      {groups.map((group) => (
        <section
          key={group.category}
          className="flex flex-col gap-4"
          aria-labelledby={`c-${group.category}`}
        >
          <h2 id={`c-${group.category}`} className="text-heading-3 text-neutral">
            {group.title}
          </h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {group.stories.map((story) => (
              <StoryCard key={story.slug} story={story} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
