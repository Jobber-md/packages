import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getSchema } from '@tiptap/core';

import { editorSetup } from '../dist/editor/create-text-editor.js';
import { defineEditorFeature } from '../dist/editor/editor-feature.js';
import { checkedToolbar, defaultToolbar } from '../dist/editor/toolbar.js';
import { headings as headingsEditor } from '../dist/features/headings.js';
import { quotes as quotesEditor } from '../dist/features/quotes.js';
import {
  checkStoredText,
  createTextSchema,
  defineFeature,
  Extension,
  headings,
  Mark,
  media,
  Node,
  quotes,
  richTextExtensions,
  tables,
} from '../dist/schema/index.js';
import { createTextView, headings as headingsView } from '../dist/static/index.js';

const names = (extensions) => {
  const { nodes, marks } = getSchema(extensions);

  return { nodes: Object.keys(nodes), marks: Object.keys(marks) };
};

const node = (name, options = {}) =>
  Node.create({
    name,
    group: 'block',
    content: 'block+',
    parseHTML: () => [{ tag: `aside.${name}` }],
    renderHTML: () => ['aside', 0],
    ...options,
  });

const callout = defineFeature({ name: 'callout', extensions: [node('callout')] });
const aside = defineFeature({
  name: 'aside',
  extensions: [node('aside'), Mark.create({ name: 'whisper', renderHTML: () => ['small', 0] })],
});

// What is stored depends on it: a change here leaves stored texts with other marks inside out.
const marks = ['link', 'bold', 'code', 'highlight', 'italic', 'strike', 'underline'];
const nodes = [
  'paragraph',
  'blockquote',
  'bulletList',
  'codeBlock',
  'doc',
  'hardBreak',
  'heading',
  'horizontalRule',
  'listItem',
  'orderedList',
  'text',
  'table',
  'tableCell',
  'tableHeader',
  'tableRow',
  'image',
  'video',
  'videoEmbed',
];

test('the kit’s own order never changes', () => {
  assert.deepEqual(names(richTextExtensions()), { nodes, marks });
  assert.deepEqual(
    names(createTextSchema({ features: [headings(), quotes(), tables(), media()] }).extensions),
    { nodes, marks },
  );
});

test('the order of the features is not the schema’s', () => {
  assert.deepEqual(
    names(createTextSchema({ features: [media(), tables(), quotes(), headings()] }).extensions),
    { nodes, marks },
  );
});

test('an app’s own features come after the kit’s, by name', () => {
  const expected = { nodes: [...nodes, 'aside', 'callout'], marks: [...marks, 'whisper'] };
  const given = [headings(), quotes(), tables(), media(), callout, aside];

  assert.deepEqual(names(createTextSchema({ features: given }).extensions), expected);
  assert.deepEqual(names(createTextSchema({ features: given.toReversed() }).extensions), expected);
});

test('a wrong or repeated feature is an error with its name', () => {
  const make =
    (...features) =>
    () =>
      createTextSchema({ features });

  assert.throws(make(headings(), headings()), /"headings" is given twice/);
  assert.throws(make(headings), /function "headings": call it/);
  assert.throws(make(undefined), /features\[0\] is not a feature/);
  assert.throws(() => defineFeature({ name: 'media', extensions: [] }), /the kit's own/);
  assert.throws(() => defineFeature({ name: 'a b', extensions: [] }), /"a b"/);
  assert.throws(
    make(defineFeature({ name: 'two', extensions: [node('callout')] }), callout),
    /"callout": the node "callout" is already in feature "two"/,
  );
  assert.throws(
    make(defineFeature({ name: 'own', extensions: [node('paragraph')] })),
    /"own": the node "paragraph" is already in every text/,
  );
  assert.throws(
    make(tables(), defineFeature({ name: 'own', extensions: [node('tableRow')] })),
    /"own": the node "tableRow" is already in feature "tables"/,
  );
  assert.throws(
    make(defineFeature({ name: 'early', extensions: [node('early', { priority: 200 })] })),
    /"early".*priority 200/,
  );
});

test('a plain extension inside a feature may have any priority', () => {
  createTextSchema({
    features: [
      defineFeature({
        name: 'keys',
        extensions: [Extension.create({ name: 'keys', priority: 1000 })],
      }),
    ],
  });
});

const withCallout = {
  type: 'doc',
  content: [
    { type: 'callout', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hi' }] }] },
  ],
};

test('a text of an unknown feature is refused, never emptied', () => {
  const plain = createTextSchema({ features: [headings(), quotes(), tables(), media()] });
  const known = createTextSchema({ features: [callout] });

  assert.deepEqual(known.check(withCallout), { opens: true, empty: false });
  assert.deepEqual(plain.check(withCallout), {
    opens: false,
    path: ['content', 0],
    reason: 'Unknown node type',
  });
  assert.equal(checkStoredText(withCallout).opens, false);
});

test('a switched-off feature’s text is refused', () => {
  const heading = { type: 'doc', content: [{ type: 'heading', attrs: { level: 2 } }] };

  assert.equal(checkStoredText(heading).opens, true);
  assert.equal(checkStoredText(heading, { headings: false }).opens, false);
});

test('a schema’s editor and reader have its features, all and only', () => {
  const schema = createTextSchema({ features: [headings(), quotes()] });

  assert.throws(
    () => createTextView({ schema, features: [headingsView(), callout] }),
    /"quotes" is missing\. "callout" isn't in the schema\./,
  );
  createTextView({ schema, features: [quotes(), headingsView()] });
});

test('a feature of another entry is an error that says where to take it', () => {
  assert.throws(() => editorSetup([headings()]), /'@jobber-space\/editor', not from/);
  assert.throws(() => createTextView({ features: [headings()] }), /editor\/static', not from/);
});

test('two features don’t say the same text', () => {
  const said = defineEditorFeature(callout, { texts: { bold: 'Callout' } });

  assert.throws(() => editorSetup([said]), /"callout": the text "bold" is already/);
});

test('the toolbar: the kit’s order, then the app’s own as given; a wrong tool is an error', () => {
  const own = defineEditorFeature(callout, {});
  const features = [own, quotesEditor(), headingsEditor()];

  assert.deepEqual(defaultToolbar(features), [
    'headings',
    '|',
    'bold',
    'italic',
    'highlight',
    'link',
    '|',
    'bulletList',
    'orderedList',
    'quotes',
    '|',
    '|',
    'callout',
  ]);
  assert.throws(() => checkedToolbar(['bold', 'tables'], features), /"tables", which is neither/);
  assert.throws(() => checkedToolbar(['bold', 'bold'], features), /"bold" twice/);
});
