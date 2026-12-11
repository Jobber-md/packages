import { Suspense } from 'react';
import type { ComponentType } from 'react';

import { stageClass } from '#/home/story-preview';
import { cn } from '#/lib/cn';
import { WorkbenchCode } from '#/workbench/workbench-code';

import { findExample } from './docs';

/**
 * An example in a document, `<Example id="in-a-form" />`: the file
 * `src/catalog/examples/<slug>/<id>.tsx` drawn on the page's stage, and that file under it, so
 * the code is what runs. `data-example` is for `pnpm visual capture`, which shoots each one.
 */
export async function DocExample({ slug, id }: { slug: string; id: string }) {
  const { Example, source } = await findExample(slug, id);

  return (
    <figure className="flex flex-col gap-3">
      <div
        data-example={id}
        className={cn(
          'flex min-h-48 min-w-0 items-center justify-center overflow-auto rounded-xl border border-neutral p-8',
          stageClass('surface'),
        )}
      >
        {/* An example that reads the time or the address renders under it, as an app's would. */}
        <Suspense>
          <Example />
        </Suspense>
      </div>
      <WorkbenchCode label="the example" code={source} />
    </figure>
  );
}

const bySlug = new Map<string, ComponentType<{ id: string }>>();

/**
 * The `Example` a document of `slug` is given, `<Example id="…" />`: one component per slug, kept,
 * so a render of the page doesn't make a new one and remount its examples.
 */
export function exampleFor(slug: string): ComponentType<{ id: string }> {
  let Example = bySlug.get(slug);

  if (!Example) {
    Example = ({ id }) => <DocExample slug={slug} id={id} />;
    bySlug.set(slug, Example);
  }

  return Example;
}
