import { createDocument, getSchema } from '@tiptap/core';
import type { JSONContent } from '@tiptap/core';
import type { Schema } from '@tiptap/pm/model';

import { openableRichText, sound } from './document.js';
import { richTextExtensions, richTextFeatures } from './extensions.js';
import type { RichTextFeatures } from './extensions.js';

/*
 * Whether the editor opens a stored text, as `TextEditor` opens it: the document
 * `openableRichText`, then Tiptap's `createDocument` with the content check on
 * (`enableContentCheck`). For a script that goes over what an app has stored, before the
 * schema or the features change; the editor itself doesn't use it.
 */

/** Where in the stored JSON: `content`, an index, `content`… */
export type StoredTextPath = (string | number)[];

export type StoredTextCheck =
  /** `empty`: no blocks, the editor opens it as a new text. */
  | { opens: true; empty: boolean }
  /** `reason`: ProseMirror's message up to its first colon, so no text of the document. */
  | { opens: false; path: StoredTextPath; reason: string };

/** The schemas by their features (`headings,quotes,tables,media` as 0 and 1). */
const schemas = new Map<string, Schema>();

/** The schema of these features, as the editor builds it: its editing and media extensions add no nodes. */
function schemaOf(features: RichTextFeatures): Schema {
  const key = [features.headings, features.quotes, features.tables, features.media]
    .map(Number)
    .join('');
  let schema = schemas.get(key);

  if (!schema) {
    schema = getSchema(richTextExtensions({ features }));
    schemas.set(key, schema);
  }

  return schema;
}

/**
 * Whether the editor with these `features` (every one on by default, as `TextEditor`)
 * would open the stored `value`, and if not, where and why.
 */
export function checkStoredText(
  value: unknown,
  features?: Partial<RichTextFeatures>,
): StoredTextCheck {
  const content = openableRichText(value);

  if (!content) {
    return { opens: true, empty: true };
  }

  const schema = schemaOf(richTextFeatures(features));

  try {
    createDocument(content, schema, undefined, { errorOnInvalidContent: true });

    return { opens: true, empty: false };
  } catch {
    return { opens: false, ...firstFailure(value, schema) };
  }
}

/** The ProseMirror error of one node as stored, or null when it reads. */
function failureOf(raw: unknown, schema: Schema): Error | null {
  const node = sound(raw);

  // An empty text or a non-object: `sound` drops it from its parent.
  if (!node) {
    return null;
  }

  try {
    schema.nodeFromJSON(node as JSONContent).check();

    return null;
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
}

/**
 * The deepest stored node that fails on its own: below it every child reads, so
 * the fault is its own (an unknown type or mark, an attribute) or its children's
 * order. The path indexes the stored JSON, empty texts counted.
 */
function firstFailure(value: unknown, schema: Schema): { path: StoredTextPath; reason: string } {
  const path: StoredTextPath = [];
  let raw = value;
  let error = failureOf(raw, schema);

  while (error) {
    const children = (raw as { content?: unknown } | null)?.content;
    const index = Array.isArray(children)
      ? children.findIndex((child) => failureOf(child, schema) !== null)
      : -1;

    if (index === -1) {
      break;
    }

    raw = (children as unknown[])[index];
    path.push('content', index);
    error = failureOf(raw, schema);
  }

  return { path, reason: reasonOf(error) };
}

/** ProseMirror puts the node's text after a colon ("Invalid content for node paragraph: <…>"). */
function reasonOf(error: Error | null): string {
  if (!error) {
    // The whole document reads node by node: what failed is the document as one.
    return 'Invalid document';
  }

  return (error.message.split(':')[0] ?? '').trim().slice(0, 120);
}
