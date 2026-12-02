import type { JSONContent } from '@tiptap/core';

/**
 * The document as ProseMirror can read it. Stored JSON may be older than the
 * schema, and one malformed piece must not take a whole page down: an empty
 * text is dropped, a node without a type keeps its children.
 */
export function sound(value: unknown): JSONContent | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const { type, attrs, content, marks, text: words } = value as Record<string, unknown>;

  if (type === 'text' && (typeof words !== 'string' || words === '')) {
    return null;
  }

  return {
    type: typeof type === 'string' ? type : 'unknown',
    ...(attrs && typeof attrs === 'object' ? { attrs: attrs as Record<string, unknown> } : {}),
    ...(Array.isArray(content)
      ? { content: content.map(sound).filter((node) => node !== null) }
      : {}),
    ...(Array.isArray(marks)
      ? {
          marks: marks.filter(
            (mark): mark is { type: string } =>
              typeof (mark as { type?: unknown } | null)?.type === 'string',
          ),
        }
      : {}),
    ...(type === 'text' ? { text: words as string } : {}),
  };
}

/**
 * What the editor opens: the document `sound`, or nothing for one with no
 * blocks (a new text may be stored as `{ type: 'doc' }`), which it would take for
 * a broken one.
 */
export function openableRichText(value: unknown): JSONContent | undefined {
  const doc = sound(value);

  return doc?.content?.length ? doc : undefined;
}
