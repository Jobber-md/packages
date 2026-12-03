import type { Extensions } from '@tiptap/core';

import { headings } from './built-in/headings.js';
import { media } from './built-in/media.js';
import { quotes } from './built-in/quotes.js';
import { tables } from './built-in/tables.js';
import { featureExtensions } from './extensions.js';
import type { TextFeature } from './features.js';
import type { StoredTextCheck } from './stored-text.js';
import { createTextSchema } from './text-schema.js';
import type { TextSchema } from './text-schema.js';

/*
 * The ready-made text: every one of the kit's features, each on or off by a switch. An app
 * with features of its own makes its kinds of text with `createTextSchema`.
 */

/** What a text may hold beyond what every text has. */
export interface RichTextFeatures {
  /** Headings, levels 2 and 3. */
  headings: boolean;
  /** Block quotes. */
  quotes: boolean;
  tables: boolean;
  /** Images, videos and YouTube or Vimeo embeds. */
  media: boolean;
}

/**
 * The features a text has: those given, and every other on. The features are a schema: a
 * text is checked against the same ones it was written with, and turning one off leaves the
 * texts already using it unopenable (`checkStoredText` finds them first).
 */
export function richTextFeatures(features: Partial<RichTextFeatures> = {}): RichTextFeatures {
  return {
    headings: features.headings ?? true,
    quotes: features.quotes ?? true,
    tables: features.tables ?? true,
    media: features.media ?? true,
  };
}

/** The features as one word, to keep what is made for them: `1101`. */
export function featuresKey(features: RichTextFeatures): string {
  return [features.headings, features.quotes, features.tables, features.media].map(Number).join('');
}

function featureList(features: RichTextFeatures): TextFeature[] {
  return [
    ...(features.headings ? [headings()] : []),
    ...(features.quotes ? [quotes()] : []),
    ...(features.tables ? [tables()] : []),
    ...(features.media ? [media()] : []),
  ];
}

export interface RichTextExtensionsOptions {
  /** What the text may hold; every feature on by default. */
  features?: Partial<RichTextFeatures> | undefined;
  /** The media nodes, when `features.media` is on: by default the schema's own. */
  media?: Extensions | undefined;
}

/** The nodes and marks of a text with these features, in the schema's order. */
export function richTextExtensions({
  features,
  media: mediaNodes,
}: RichTextExtensionsOptions = {}): Extensions {
  return featureExtensions(featureList(richTextFeatures(features)), (feature) =>
    feature.name === 'media' && mediaNodes ? mediaNodes : feature.extensions,
  );
}

const schemas = new Map<string, TextSchema>();

/**
 * Whether the editor with these `features` (every one on by default, as `TextEditor`)
 * would open the stored `value`, and if not, where and why.
 */
export function checkStoredText(
  value: unknown,
  features?: Partial<RichTextFeatures>,
): StoredTextCheck {
  const given = richTextFeatures(features);
  const key = featuresKey(given);
  let schema = schemas.get(key);

  if (!schema) {
    schema = createTextSchema({ features: featureList(given) });
    schemas.set(key, schema);
  }

  return schema.check(value);
}
