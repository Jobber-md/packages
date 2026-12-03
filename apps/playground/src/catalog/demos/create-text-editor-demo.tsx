'use client';

import dynamic from 'next/dynamic';
import { useId, useState } from 'react';

import { Alert, AlertBody } from '@jobber-space/components/alert';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { Skeleton } from '@jobber-space/components/skeleton';
import type { JSONContent } from '@jobber-space/editor';

import { plainScript, script } from './callout/callout';
import { ScriptView } from './callout/callout-view';

/* The editors are in a file of their own, loaded where they are shown, in the browser only. */
const ScriptEditor = dynamic(
  () => import('./callout/callout-editor').then((mod) => mod.ScriptEditor),
  { ssr: false, loading: () => <Skeleton className="h-74 w-full rounded-lg" /> },
);

const PlainScriptEditor = dynamic(
  () => import('./callout/callout-editor').then((mod) => mod.PlainScriptEditor),
  { ssr: false, loading: () => <Skeleton className="h-74 w-full rounded-lg" /> },
);

const paragraph = (text: string): JSONContent => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
});

const sample: JSONContent = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'A refund by phone' }],
    },
    paragraph('Ask for the order’s number, then read it back.'),
    {
      type: 'callout',
      attrs: { tone: 'warning' },
      content: [paragraph('Never ask for a card’s number.')],
    },
    {
      type: 'callout',
      attrs: { tone: 'note' },
      content: [paragraph('A refund takes up to five days.')],
    },
  ],
};

export interface CreateTextEditorDemoProps {
  /** The editor that has the callout, or one that doesn't. */
  callout: boolean;
}

/** An editor with a feature of its own, its reader, and what the check says of the text. */
export function CreateTextEditorDemo({ callout }: CreateTextEditorDemoProps) {
  const label = useId();
  const [doc, setDoc] = useState<JSONContent>(sample);
  const check = (callout ? script : plainScript).check(doc);
  const Editor = callout ? ScriptEditor : PlainScriptEditor;

  return (
    <div className="flex w-full max-w-3xl flex-col gap-8 [&_aside]:my-4 [&_aside]:rounded-lg [&_aside]:bg-neutral-subtle [&_aside]:p-4 [&_aside[data-callout=warning]]:bg-warning-subtle">
      <Field>
        <FieldLabel id={label}>Script</FieldLabel>
        <Editor defaultValue={doc} onChange={setDoc} labelledBy={label} locale="en" />
      </Field>
      <Alert tone={check.opens ? 'success' : 'danger'}>
        <AlertBody>
          {check.opens
            ? 'The check: this editor opens the text.'
            : `The check: this editor doesn’t open the text. ${check.reason} at ${check.path.join('.')}.`}
        </AlertBody>
      </Alert>
      <ScriptView doc={doc} />
    </div>
  );
}
