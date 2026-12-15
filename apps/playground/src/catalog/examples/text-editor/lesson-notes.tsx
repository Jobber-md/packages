'use client';

import dynamic from 'next/dynamic';
import { useId, useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { Skeleton } from '@jobber-space/components/skeleton';
import type { JSONContent } from '@jobber-space/editor';

/*
 * The editor loads in the browser only, and only on the page that writes: Tiptap's React
 * binding reads Math.random() while rendering, which a server render refuses.
 */
const TextEditor = dynamic(() => import('@jobber-space/editor').then((mod) => mod.TextEditor), {
  ssr: false,
  loading: () => <Skeleton className="h-40 w-full rounded-lg" />,
});

/** The words of a text, through every block it holds. */
function countWords(doc: JSONContent): number {
  const own = doc.text?.split(/\s+/).filter(Boolean).length ?? 0;

  return own + (doc.content ?? []).reduce((sum, child) => sum + countWords(child), 0);
}

export default function LessonNotes() {
  const label = useId();
  const [words, setWords] = useState(0);

  return (
    <Field className="w-full max-w-xl">
      <FieldLabel id={label}>Notes for the lesson</FieldLabel>
      {/* Notes need no tables or pictures, so their tools stay out of the toolbar. */}
      <TextEditor
        defaultValue={null}
        onChange={(doc) => setWords(countWords(doc))}
        labelledBy={label}
        placeholder="What should the trainer remember?"
        features={{ tables: false, media: false }}
        size="sm"
      />
      <FieldDescription>
        {words} {words === 1 ? 'word' : 'words'}
      </FieldDescription>
    </Field>
  );
}
