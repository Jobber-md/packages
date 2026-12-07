import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '../dist/components/select/select.js';

/** A select open on the server, its value chosen, with one item of these props. */
function render(itemProps) {
  return renderToStaticMarkup(
    h(
      Select,
      { defaultOpen: true, defaultValue: 'admin', items: [{ value: 'admin', label: 'Admin' }] },
      h(SelectTrigger, { 'aria-label': 'Role' }),
      h(SelectContent, null, h(SelectItem, { value: 'admin', ...itemProps }, 'Admin')),
    ),
  );
}

test("an item's description goes under its text, and the trigger shows the label alone", () => {
  const html = render({ description: 'Can manage billing' });

  assert.match(
    html,
    /data-slot="select-item-body"[^>]*>.*Admin.*<span data-slot="select-item-description"[^>]*>Can manage billing<\/span>/,
  );
  assert.match(html, /data-slot="select-value"[^>]*>Admin<\/span>/);
});

test('an item without a description renders its text alone', () => {
  assert.doesNotMatch(render({}), /select-item-body|select-item-description/);
});
