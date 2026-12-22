'use client';

import dynamic from 'next/dynamic';
import { useId, useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { Form } from '@jobber-space/components/form';
import type { JSONContent, TextEditorMedia } from '@jobber-space/editor';
import { TextView } from '@jobber-space/editor/static';
import { CheckboxField } from '@jobber-space/form/fields/checkbox-field';
import { NumberField } from '@jobber-space/form/fields/number-field';
import { SelectField } from '@jobber-space/form/fields/select-field';
import { SwitchField } from '@jobber-space/form/fields/switch-field';
import { TextField } from '@jobber-space/form/fields/text-field';
import { useForm } from '@jobber-space/form/use-form';

/* In the browser only: Tiptap starts after mounting. */
const TextEditor = dynamic(() => import('@jobber-space/editor').then((mod) => mod.TextEditor), {
  ssr: false,
});

const review: JSONContent = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'A lighthouse of one’s own' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Best read ' },
        { type: 'text', marks: [{ type: 'highlight' }], text: 'by the window' },
        { type: 'text', text: '. Ask for it at ' },
        {
          type: 'text',
          marks: [{ type: 'link', attrs: { href: 'mailto:ana@example.com' } }],
          text: 'the desk',
        },
        { type: 'text', text: '.' },
      ],
    },
    {
      type: 'image',
      attrs: { fileId: 'cover', alt: 'The cover', caption: 'The first cover', size: 'small' },
    },
  ],
};

/** No file leaves the page: the desk takes none, and says so. */
const media: TextEditorMedia = {
  accept: { image: { types: ['image/png'], maxSize: 1024 ** 2 } },
  upload: async () => ({ error: 'The desk is closed.' }),
  resolve: async () => null,
};

interface Card {
  title: string;
  shelf: string;
  copies: number | null;
  lend: boolean;
  signed: boolean;
}

/** The rules of the card, as any Standard Schema: a title it can't do without. */
const card = {
  '~standard': {
    version: 1,
    vendor: 'own-look',
    validate: (value: unknown) =>
      (value as Card).title
        ? { value: value as Card }
        : { issues: [{ message: 'A book has a title.', path: ['title'] }] },
    types: undefined as unknown as { input: Card; output: Card },
  },
} as const;

/** The form's fields and the editor, on their `required.css` alone. */
export function Writing() {
  const label = useId();
  const [doc, setDoc] = useState(review);
  const [kept, setKept] = useState('');

  const form = useForm(card, {
    defaults: { title: '', shelf: 'sea', copies: 2, lend: true, signed: false },
    onSubmit: async (values) => setKept(values.title),
  });

  return (
    <section className="writing">
      <h2>Write a review</h2>
      <Form {...form.props}>
        <TextField field={form.field('title')} label="Title" required />
        <SelectField
          field={form.field('shelf')}
          label="Shelf"
          options={[
            { value: 'sea', label: 'The sea' },
            { value: 'land', label: 'The land' },
          ]}
        />
        <NumberField field={form.field('copies')} label="Copies" min={0} />
        <SwitchField field={form.field('lend')} label="May be lent" description="For two weeks" />
        <CheckboxField field={form.field('signed')} label="Signed by the author" />
        <Button type="submit">Keep the card</Button>
        {kept ? <output>Kept: {kept}</output> : null}
      </Form>
      <Field>
        <FieldLabel id={label}>Review</FieldLabel>
        <TextEditor
          labelledBy={label}
          defaultValue={review}
          onChange={setDoc}
          media={media}
          placeholder="What stayed with you?"
        />
      </Field>
      <TextView doc={doc} />
    </section>
  );
}
