import { Fragment } from 'react';

import { cn } from '@jobber-space/components/utils';

import { initialValues } from '#/catalog/controls';
import type { StoryEntry } from '#/catalog/story';

/** A stage's surface: the grey page, or the brand's strip for what sits on it. */
export function stageClass(stage: 'surface' | 'brand') {
  return stage === 'brand' ? 'bg-surface-brand bg-brand-glow text-on-brand' : 'bg-surface-page';
}

/**
 * A component as it opens, small, on a card of the index: under `inert`, so it is a picture of
 * the real part, out of the tab order and of a screen reader's way.
 */
export function StoryPreview({ story }: { story: StoryEntry }) {
  const values = initialValues(story.controls);
  const [rowKey] = story.matrix ?? [];
  const row = rowKey ? story.controls[rowKey] : undefined;

  return (
    <div
      inert
      className={cn(
        'relative flex h-40 items-center justify-center overflow-hidden border-b border-neutral px-4',
        stageClass(story.stage?.(values) ?? 'surface'),
      )}
    >
      {story.compact && rowKey && row?.kind === 'options' ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {row.options.map((option) => (
            <Fragment key={option}>{story.render({ ...values, [rowKey]: option })}</Fragment>
          ))}
        </div>
      ) : (
        <div className="flex origin-center scale-80 items-center justify-center">
          {story.render(values)}
        </div>
      )}
    </div>
  );
}
