import type { ComponentProps, ComponentType, ReactNode } from 'react';

import { cn } from '@jobber-space/components/utils';

import { checkFeatures, orderedFeatures } from '../schema/extensions.js';
import { isBuiltIn } from '../schema/features.js';
import type { JSONContent, TextFeature, TextSchema } from '../schema/index.js';
import { matchFeatures } from '../schema/text-schema.js';
import { renderView, viewExtensions } from './render.js';
import { viewPart } from './view-feature.js';
import type { AnyViewFeature, ViewFeatureProps } from './view-feature.js';

export interface CreateTextViewOptions<Features extends readonly AnyViewFeature[]> {
  /**
   * What the texts may hold beyond what every text has. More than they use does no harm: a
   * reader may take every feature of several editors.
   */
  features: Features;
  /** The kind of text it shows: features that aren't exactly the schema's are an error. */
  schema?: TextSchema;
}

export interface BaseTextViewProps extends ComponentProps<'div'> {
  doc: JSONContent;
  /**
   * What a run of text shows: by default the text itself. For a marker of the app's own
   * in the words (a gap to fill), which becomes what this returns.
   */
  renderText?: (text: string) => ReactNode;
}

/** What the reader of these features takes. */
export type CreatedTextViewProps<Features extends readonly AnyViewFeature[]> = BaseTextViewProps &
  ViewFeatureProps<Features>;

/** The kit's features whose nodes their HTML doesn't show: without their view they would be lost. */
const needView = new Set(['headings', 'media']);

/**
 * A reader of texts with these features, rendered as plain React: no editor shipped to
 * readers, and a server component as well as a client one. Call it once, outside components.
 *
 * ```tsx
 * export const ArticleView = createTextView({
 *   schema: article,
 *   features: [headings(), quotes(), tables(), media()],
 * });
 * ```
 */
export function createTextView<const Features extends readonly AnyViewFeature[]>({
  features: given,
  schema,
}: CreateTextViewOptions<Features>): ComponentType<CreatedTextViewProps<Features>> {
  if (schema) {
    matchFeatures(given, schema, 'createTextView');
  }

  const features = orderedFeatures(checkFeatures<TextFeature>(given));

  for (const feature of features) {
    if (isBuiltIn(feature) && needView.has(feature.name) && !viewPart(feature)) {
      throw new Error(
        `Feature "${feature.name}" has no view: import it from '@jobber-space/editor/static', not from /schema.`,
      );
    }
  }

  const extensions = viewExtensions(features);
  // The features' own props, which the element doesn't take.
  const own = new Set(features.flatMap((feature) => viewPart(feature)?.props ?? []));

  function CreatedTextView({ doc, renderText, className, ...props }: BaseTextViewProps) {
    const element = Object.fromEntries(Object.entries(props).filter(([name]) => !own.has(name)));

    return (
      <div
        data-slot="text-view"
        className={cn('prose-article text-neutral', className)}
        {...element}
      >
        {renderView(doc, { features, extensions, props, renderText })}
      </div>
    );
  }

  return CreatedTextView as ComponentType<CreatedTextViewProps<Features>>;
}
