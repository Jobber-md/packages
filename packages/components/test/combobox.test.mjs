import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../dist/components/combobox/combobox.js';

/** A combobox open on the server, its value chosen, with one item of these props. */
function render(itemProps) {
  return renderToStaticMarkup(
    h(
      Combobox,
      { defaultOpen: true, defaultValue: 'admin', items: [{ value: 'admin', label: 'Admin' }] },
      h(ComboboxInput, { 'aria-label': 'Role' }),
      h(
        ComboboxContent,
        null,
        h(
          ComboboxList,
          null,
          h(ComboboxItem, { value: 'admin', label: 'Admin', ...itemProps }, 'Admin'),
        ),
      ),
    ),
  );
}

test("an item's description goes under its text, and the input shows the label alone", () => {
  const html = render({ description: 'Can manage billing' });

  assert.match(
    html,
    /data-slot="combobox-item-body"[^>]*><span>Admin<\/span><span data-slot="combobox-item-description"[^>]*>Can manage billing<\/span>/,
  );
  assert.match(html, /<input[^>]*value="Admin"/);
});

test('an item without a description renders its text alone', () => {
  assert.doesNotMatch(render({}), /combobox-item-body|combobox-item-description/);
});
