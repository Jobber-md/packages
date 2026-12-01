'use client';

import { SearchIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { Badge } from '@jobber-space/components/badge';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@jobber-space/components/empty';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@jobber-space/components/input-group';
import { Kbd } from '@jobber-space/components/kbd';
import { LinkOverlay, LinkOverlayLink } from '@jobber-space/components/link-overlay';

import { componentHref, stories, storiesByCategory } from '#/catalog/catalog';
import type { StoryEntry } from '#/catalog/story';
import { foundations } from '#/foundations/foundations';

import { StoryPreview } from './story-preview';

function matches(query: string, ...texts: string[]) {
  const needle = query.trim().toLowerCase();

  return needle === '' || texts.some((text) => text.toLowerCase().includes(needle));
}

/** The props a story's controls change, by name: `variant · tone · size`. */
function propNames(story: StoryEntry) {
  return Object.entries(story.controls)
    .filter(([, control]) => control.kind !== 'text')
    .map(([name]) => name);
}

function StoryCard({ story }: { story: StoryEntry }) {
  return (
    <li className="flex">
      <LinkOverlay
        render={<article />}
        className="group hover:shadow-md flex flex-1 flex-col overflow-hidden rounded-xl border border-neutral bg-surface transition-[border-color,box-shadow] hover:border-control-hover"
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

/** The index: every component by category, then the foundations, under a search. */
export function ComponentIndex() {
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);

  // "/" puts the cursor in the search, as on most kits' sites.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const { target } = event;
      const typing =
        target instanceof Element && target.closest('input, textarea, select, [contenteditable]');

      if (event.key !== '/' || typing) {
        return;
      }

      event.preventDefault();
      search.current?.focus();
    };

    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const found = stories.filter((story) => matches(query, story.name, story.about, story.category));
  const groups = storiesByCategory(found);
  const pages = foundations.filter((entry) => matches(query, entry.title, entry.about));

  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-4">
        <p className="font-mono text-sm text-primary">@jobber-space/components</p>
        <h1 className="text-heading-1 text-neutral">The kit, a component at a time</h1>
        <p className="max-w-2xl text-body text-neutral-muted">
          Every component on invented data. Open one to switch its variants, see them all side by
          side, and copy its JSX; the address keeps what you picked.
        </p>
        <p className="flex gap-4 text-sm text-neutral-muted">
          <span>
            <span className="font-semibold text-neutral">{stories.length}</span> components
          </span>
        </p>
        <InputGroup className="max-w-md">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            ref={search}
            type="search"
            aria-label="Search components"
            placeholder="Search components"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <InputGroupAddon>
            <Kbd>/</Kbd>
          </InputGroupAddon>
        </InputGroup>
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
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {group.stories.map((story) => (
              <StoryCard key={story.slug} story={story} />
            ))}
          </ul>
        </section>
      ))}

      {pages.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="c-foundations">
          <div className="flex flex-col gap-1">
            <h2 id="c-foundations" className="text-heading-3 text-neutral">
              Foundations
            </h2>
            <p className="text-sm text-neutral-muted">What every component is built on.</p>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {pages.map((entry) => (
              <li key={entry.slug} className="flex">
                <Link
                  href={`/${entry.slug}`}
                  className="flex flex-1 flex-col gap-0.5 rounded-lg border border-neutral bg-surface px-4 py-3 transition-colors hover:bg-neutral-subtle"
                >
                  <span className="text-sm font-medium text-neutral">{entry.title}</span>
                  <span className="text-sm text-neutral-muted">{entry.about}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {groups.length === 0 && pages.length === 0 && (
        <Empty appearance="muted">
          <EmptyHeader>
            <EmptyTitle level={2}>Nothing called “{query.trim()}”</EmptyTitle>
            <EmptyDescription>Try a component’s name: button, card, tabs.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
}
