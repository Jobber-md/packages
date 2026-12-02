'use client';

import dynamic from 'next/dynamic';
import { useId, useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@jobber-space/components/field';
import { Skeleton } from '@jobber-space/components/skeleton';
import type { JSONContent, TextEditorMedia } from '@jobber-space/editor';
import { TextView } from '@jobber-space/editor/static';

/*
 * As an app loads it: in the browser only, and only where it is shown. Tiptap starts after
 * mounting, and its React binding reads Math.random() while rendering, which a prerender
 * under Cache Components refuses.
 */
const TextEditor = dynamic(() => import('@jobber-space/editor').then((mod) => mod.TextEditor), {
  ssr: false,
  loading: () => <Skeleton className="h-74 w-full rounded-lg" />,
});

/** A picture the sample text holds from the start, by its file id: drawn here, no network. */
const SAMPLE_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect width="640" height="320" fill="#e8eef9"/><circle cx="160" cy="160" r="90" fill="#7aa2e3"/><rect x="300" y="90" width="260" height="28" rx="14" fill="#9db7e8"/><rect x="300" y="146" width="200" height="28" rx="14" fill="#b9cbee"/><rect x="300" y="202" width="230" height="28" rx="14" fill="#d3def4"/></svg>',
)}`;

const sample: JSONContent = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Greeting a new customer' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Say your name and the shop’s, then ask how you can help. ' },
        { type: 'text', marks: [{ type: 'highlight' }], text: 'Good morning, this is Ana.' },
        { type: 'text', text: ' Questions about an order go to ' },
        {
          type: 'text',
          marks: [{ type: 'link', attrs: { href: 'mailto:orders@example.com' } }],
          text: 'orders@example.com',
        },
        { type: 'text', text: '.' },
      ],
    },
    {
      type: 'bulletList',
      content: ['Listen to the end', 'Repeat the request', 'Offer the next step'].map((text) => ({
        type: 'listItem',
        content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
      })),
    },
    {
      type: 'image',
      attrs: {
        fileId: 'sample-diagram',
        alt: 'Three steps of a call',
        caption: '',
        size: 'medium',
      },
    },
  ],
};

/**
 * Uploads that go nowhere: a file "arrives" over two seconds, and is shown from its own blob
 * URL. The store is the demo's, so the reader below shows what the editor uploaded.
 */
function createFakeMedia(links: Map<string, string>): TextEditorMedia {
  return {
    accept: {
      image: {
        types: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'],
        maxSize: 10 * 1024 ** 2,
      },
      video: { types: ['video/mp4', 'video/webm'], maxSize: 200 * 1024 ** 2 },
    },
    upload: (file, { onProgress, signal }) =>
      new Promise((resolve) => {
        let progress = 0;

        const timer = setInterval(() => {
          progress = Math.min(1, progress + 0.1);
          onProgress(progress);

          if (progress === 1) {
            clearInterval(timer);

            const fileId = crypto.randomUUID();

            links.set(fileId, URL.createObjectURL(file));
            resolve({ fileId });
          }
        }, 200);

        signal.addEventListener('abort', () => {
          clearInterval(timer);
          // Cancelled by the author: nothing to say.
          resolve({ error: null });
        });
      }),
    resolve: async (fileId) => links.get(fileId) ?? null,
  };
}

export interface TextEditorDemoProps {
  headings: boolean;
  quotes: boolean;
  tables: boolean;
  media: boolean;
  size: 'md' | 'sm';
  invalid: boolean;
  reader: boolean;
}

/** The editor on an invented text, and the reader under it rendering what it writes. */
export function TextEditorDemo({
  headings,
  quotes,
  tables,
  media,
  size,
  invalid,
  reader,
}: TextEditorDemoProps) {
  const label = useId();
  const [links] = useState(() => new Map([['sample-diagram', SAMPLE_IMAGE]]));
  const [fakeMedia] = useState(() => createFakeMedia(links));
  const [doc, setDoc] = useState<JSONContent>(sample);

  // The features are the editor's schema, read when it starts: a change starts a new one.
  const key = [headings, quotes, tables, media, size].join();

  return (
    <div className="flex w-full max-w-3xl flex-col gap-8">
      <Field invalid={invalid}>
        <FieldLabel id={label}>Script</FieldLabel>
        <TextEditor
          key={key}
          defaultValue={sample}
          onChange={setDoc}
          labelledBy={label}
          invalid={invalid}
          placeholder="Write the script…"
          features={{ headings, quotes, tables, media }}
          media={fakeMedia}
          size={size}
          locale="en"
        />
        <FieldDescription>Uploads stay in this tab: nothing is sent anywhere.</FieldDescription>
      </Field>
      {reader ? <TextView doc={doc} media={Object.fromEntries(links)} /> : null}
    </div>
  );
}
