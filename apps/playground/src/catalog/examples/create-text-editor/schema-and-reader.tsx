'use client';

import dynamic from 'next/dynamic';
import { useId, useState } from 'react';

import { Field, FieldLabel } from '@jobber-space/components/field';
import { Skeleton } from '@jobber-space/components/skeleton';
import type { JSONContent } from '@jobber-space/editor';
import { createTextSchema, headings, quotes } from '@jobber-space/editor/schema';
import * as view from '@jobber-space/editor/static';

/*
 * A kind of text: what a help article may hold. One list for its editor, its reader and the
 * check of what is stored, which an app keeps in a file the server and the browser both read.
 */
const article = createTextSchema({ features: [headings(), quotes()] });

/* The reader, made once: plain React, a server component as well as a client one. */
const ArticleView = view.createTextView({
  schema: article,
  features: [view.headings(), view.quotes()],
});

/* The editor, made once and in the browser only, on the same schema. */
const ArticleEditor = dynamic(
  () =>
    import('@jobber-space/editor').then((editor) =>
      editor.createTextEditor({
        schema: article,
        features: [editor.headings(), editor.quotes()],
      }),
    ),
  { ssr: false, loading: () => <Skeleton className="h-40 w-full rounded-lg" /> },
);

/** An article as the app stored it: invented here. */
const stored: JSONContent = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Changing your password' }],
    },
    {
      type: 'blockquote',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'We never ask for your password by email.' }],
        },
      ],
    },
  ],
};

export default function SchemaAndReader() {
  const label = useId();
  const [doc, setDoc] = useState(stored);

  // A text stored before the schema lost a feature may no longer open: check before editing.
  const check = article.check(stored);

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <Field>
        <FieldLabel id={label}>Article</FieldLabel>
        {check.opens ? (
          <ArticleEditor defaultValue={stored} onChange={setDoc} labelledBy={label} size="sm" />
        ) : (
          <p className="text-sm text-danger">This article can't be edited here: {check.reason}.</p>
        )}
      </Field>
      <ArticleView doc={doc} />
    </div>
  );
}
