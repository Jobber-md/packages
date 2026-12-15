'use client';

import dynamic from 'next/dynamic';
import { useId, useState } from 'react';

import { Field, FieldLabel } from '@jobber-space/components/field';
import { Skeleton } from '@jobber-space/components/skeleton';
import type { JSONContent } from '@jobber-space/editor';
import { TextView } from '@jobber-space/editor/static';

/*
 * The editor loads in the browser only, and only on the page that writes: Tiptap's React
 * binding reads Math.random() while rendering, which a server render refuses.
 */
const TextEditor = dynamic(() => import('@jobber-space/editor').then((mod) => mod.TextEditor), {
  ssr: false,
  loading: () => <Skeleton className="h-40 w-full rounded-lg" />,
});

/** A text as an app stores it: Tiptap JSON, here invented. */
const stored: JSONContent = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Opening the shop' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Turn the lights on, then the till. ' },
        { type: 'text', marks: [{ type: 'bold' }], text: 'Count the float' },
        { type: 'text', text: ' before the first customer.' },
      ],
    },
  ],
};

export default function WithReader() {
  const label = useId();
  const [doc, setDoc] = useState(stored);

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <Field>
        <FieldLabel id={label}>Checklist</FieldLabel>
        <TextEditor
          defaultValue={stored}
          onChange={setDoc}
          labelledBy={label}
          features={{ tables: false, media: false }}
          size="sm"
        />
      </Field>
      {/* What readers see: plain React, with no editor in their page. */}
      <TextView doc={doc} />
    </div>
  );
}
