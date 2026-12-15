'use client';

import dynamic from 'next/dynamic';
import { useId } from 'react';

import { Field, FieldLabel } from '@jobber-space/components/field';
import { Skeleton } from '@jobber-space/components/skeleton';

/*
 * An editor of quotes alone, with its tools in an order of its own. It is made once, as its
 * module loads, in the browser only: Tiptap's React binding reads Math.random() while
 * rendering, which a server render refuses.
 */
const AnswerEditor = dynamic(
  () =>
    import('@jobber-space/editor').then((editor) =>
      editor.createTextEditor({
        features: [editor.quotes()],
        toolbar: ['bold', 'italic', 'link', '|', 'bulletList', 'orderedList', 'quotes'],
      }),
    ),
  { ssr: false, loading: () => <Skeleton className="h-40 w-full rounded-lg" /> },
);

export default function OwnToolbar() {
  const label = useId();

  return (
    <Field className="w-full max-w-xl">
      <FieldLabel id={label}>Reply to Ana Rusu</FieldLabel>
      <AnswerEditor
        defaultValue={null}
        // An app keeps the draft here; this one doesn't.
        onChange={() => {}}
        labelledBy={label}
        placeholder="Quote her question, then answer it…"
        size="sm"
      />
    </Field>
  );
}
