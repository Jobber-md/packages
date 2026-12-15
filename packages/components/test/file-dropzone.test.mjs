import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Field, FieldErrors, FieldLabel } from '../dist/components/field/index.js';
import { FileDropzone } from '../dist/components/file-dropzone/index.js';

test('in a Field it is the field’s control: named by its label, described and invalid with it', () => {
  const html = renderToStaticMarkup(
    h(
      Field,
      { name: 'invoice', invalid: true },
      h(FieldLabel, {}, 'Invoice'),
      h(FileDropzone, { onFiles() {} }, 'Drop'),
      h(FieldErrors, { errors: ['Add the invoice.'] }),
    ),
  );

  const label = /<label[^>]* id="([^"]+)"/.exec(html)?.[1];
  const trigger = /<button[^>]*data-slot="file-input-trigger"[^>]*>/.exec(html)?.[0] ?? '';

  assert.ok(trigger.includes(`aria-labelledby="${label}"`), trigger);
  assert.match(trigger, / aria-describedby="[^"]*-error"/);
  assert.match(trigger, / aria-invalid="true"/);
});
