import { getSchema } from '@tiptap/core';
import type { Extensions } from '@tiptap/core';
import type { Schema } from '@tiptap/pm/model';

import { checkFeatures, featureExtensions } from './extensions.js';
import type { TextFeature } from './features.js';
import { checkAgainst } from './stored-text.js';
import type { StoredTextCheck } from './stored-text.js';

export interface TextSchemaOptions<Features extends readonly TextFeature[]> {
  /** What the text may hold beyond what every text has. Their order doesn't matter. */
  features: Features;
}

/** A kind of text: what it may hold, for its editor, its reader and its check. */
export interface TextSchema<Features extends readonly TextFeature[] = readonly TextFeature[]> {
  readonly features: Features;
  /** Its Tiptap nodes and marks, in the schema's order. */
  readonly extensions: Extensions;
  /** Whether an editor with these features would open the stored `value`, and if not, where and why. */
  check: (value: unknown) => StoredTextCheck;
}

/**
 * A kind of text. Call it once, outside components, in a file the server and the browser
 * both read, and give the result to `createTextEditor` and `createTextView` as `schema`:
 * they refuse a list of features that isn't this one.
 */
export function createTextSchema<const Features extends readonly TextFeature[]>({
  features,
}: TextSchemaOptions<Features>): TextSchema<Features> {
  const extensions = featureExtensions(checkFeatures(features));
  let schema: Schema | undefined;

  return {
    features,
    extensions,
    check: (value) => checkAgainst(value, (schema ??= getSchema(extensions))),
  };
}

/** Throws when the features of an editor or a reader aren't its schema's, naming them. */
export function matchFeatures(
  features: readonly TextFeature[],
  schema: TextSchema,
  what: string,
): void {
  const names = new Set(features.map(({ name }) => name));
  const expected = new Set(schema.features.map(({ name }) => name));
  const missing = [...expected].filter((name) => !names.has(name));
  const extra = [...names].filter((name) => !expected.has(name));

  if (missing.length > 0 || extra.length > 0) {
    throw new Error(
      [
        `${what}: its features aren't its schema's.`,
        ...missing.map((name) => `"${name}" is missing.`),
        ...extra.map((name) => `"${name}" isn't in the schema.`),
      ].join(' '),
    );
  }
}
