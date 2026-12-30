'use client';

import { RotateCcwIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { TextLink } from '@jobber-space/components/text-link';

import { findStory } from '#/catalog/catalog';
import { initialValues, paramsFromValues, valuesFromParams } from '#/catalog/controls';
import type { ControlValue } from '#/catalog/controls';
import { categories } from '#/catalog/story';
import type { StoryEntry } from '#/catalog/story';
import { stageClass } from '#/home/story-preview';
import { cn } from '#/lib/cn';

import { WorkbenchCode } from './workbench-code';
import { WorkbenchControls } from './workbench-controls';

function WorkbenchView({
  story,
  values,
  onChange,
}: {
  story: StoryEntry;
  values: Record<string, ControlValue | undefined>;
  onChange?: (values: Record<string, ControlValue | undefined>) => void;
}) {
  const query = paramsFromValues(story.controls, values);
  const changed = query !== '';

  return (
    // The contents beside a document point here, at the top of the page.
    <div id="playground" className="flex scroll-mt-20 flex-col gap-8">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-neutral-muted">{categories[story.category]}</p>
        <h1 className="text-heading-1 text-neutral">{story.name}</h1>
        <p className="max-w-2xl text-body text-neutral-muted">{story.about}</p>
      </header>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <section
          aria-label="Preview"
          data-surface={story.stage?.(values) === 'brand' ? 'brand' : undefined}
          className={cn(
            'flex min-h-80 min-w-0 flex-1 items-center justify-center overflow-auto rounded-xl border border-neutral p-8',
            stageClass(story.stage?.(values) ?? 'surface'),
          )}
        >
          {story.render(values)}
        </section>

        <aside
          aria-labelledby="props-title"
          className="flex shrink-0 flex-col gap-4 rounded-xl border border-neutral bg-surface p-4 lg:w-sidebar"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="props-title" className="text-md font-semibold text-neutral">
              Props
            </h2>
            <Button
              variant="ghost"
              tone="neutral"
              size="sm"
              disabled={!changed || !onChange}
              onClick={() => onChange?.(initialValues(story.controls))}
            >
              <RotateCcwIcon aria-hidden />
              Reset
            </Button>
          </div>
          <WorkbenchControls
            controls={story.controls}
            values={values}
            onChange={(name, value) => onChange?.({ ...values, [name]: value })}
          />
          {/* A plain link: the page is under another root layout, which is loaded whole. */}
          <TextLink
            href={`/bare/${story.slug}${changed ? `?${query}` : ''}`}
            variant="hover"
            className="mt-auto text-sm"
          >
            Without a look
          </TextLink>
        </aside>
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="code-title">
        <h2 id="code-title" className="text-heading-3 text-neutral">
          Code
        </h2>
        <WorkbenchCode
          label="the import"
          code={[
            ...Object.entries(story.alsoImports ?? {}).map(
              ([module, names]) => `import { ${names} } from '${module}';`,
            ),
            `import { ${story.imports} } from '${story.module}';`,
          ].join('\n')}
        />
        <WorkbenchCode label="the JSX" code={story.code(values)} />
      </section>
    </div>
  );
}

/**
 * A component's page: the preview, a control per prop and the JSX for what they're set to.
 * The address mirrors the values (`?variant=outline`), so a link, a reload or an agent opens
 * the same state; a change replaces the entry, not adds one. The values live in state:
 * Next.js syncs useSearchParams with the History API in a transition, so two quick clicks
 * would build on a stale address.
 */
function StatefulWorkbench({ story }: { story: StoryEntry }) {
  const params = useSearchParams();
  const [values, setValues] = useState<Record<string, ControlValue | undefined>>(() =>
    valuesFromParams(story.controls, params),
  );

  const onChange = (next: Record<string, ControlValue | undefined>) => {
    const query = paramsFromValues(story.controls, next);

    setValues(next);
    // The hash stays: a link to an example of the document keeps pointing at it.
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
    );
  };

  return <WorkbenchView story={story} values={values} onChange={onChange} />;
}

// By slug: a story carries functions, which can't cross from the server page.
export function ComponentWorkbench({ slug }: { slug: string }) {
  const story = findStory(slug);

  return story ? <StatefulWorkbench story={story} /> : null;
}

/** The page before the address is read (the static shell): the first values, the controls off. */
export function ComponentWorkbenchFallback({ slug }: { slug: string }) {
  const story = findStory(slug);

  return story ? <WorkbenchView story={story} values={initialValues(story.controls)} /> : null;
}
