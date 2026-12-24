import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Field, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';

import { OwnField } from '../dist/editor/own-field.js';
import { TextEditor } from '../dist/index.js';

const attribute = (tag, name) => new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1];

test('a control of the editor takes neither the id nor the name of the Field around it', () => {
  const html = renderToStaticMarkup(
    createElement(
      Field,
      { name: 'answer' },
      createElement(FieldLabel, null, 'Answer'),
      createElement(OwnField, null, createElement(Input, { 'aria-label': 'Caption' })),
    ),
  );
  const label = /<label[^>]*>/.exec(html)[0];
  const input = /<input[^>]*>/.exec(html)[0];

  assert.notEqual(attribute(input, 'id'), attribute(label, 'for'));
  assert.equal(attribute(input, 'name'), undefined);
  assert.equal(attribute(input, 'aria-label'), 'Caption');
});

test('a Field turned off still turns off what is inside', () => {
  const html = renderToStaticMarkup(
    createElement(
      Field,
      { disabled: true },
      createElement(OwnField, null, createElement(Input, { 'aria-label': 'Caption' })),
    ),
  );

  assert.match(/<input[^>]*>/.exec(html)[0], / disabled=""/);
});

test("the editor's toolbar stands in a field of its own", () => {
  const html = renderToStaticMarkup(
    createElement(
      Field,
      null,
      createElement(TextEditor, { defaultValue: null, onChange: () => {} }),
    ),
  );

  assert.match(
    html,
    /<div[^>]*data-slot="text-editor-own-field"[^>]*><div[^>]*data-slot="toolbar"/,
  );
});
