import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { ComboboxField } from '../dist/fields/combobox-field.js';
import { useForm } from '../dist/use-form.js';

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

const years = [
  { value: 2025, label: 'Year 2025' },
  { value: 2026, label: 'Year 2026' },
];

/** A combobox of a form with these defaults, rendered on the server as a page's first paint. */
function render(defaults, props) {
  function Host() {
    const form = useForm(schema, { defaults, onSubmit: async () => undefined });

    return createElement(ComboboxField, { field: form.field('value'), label: 'Value', ...props });
  }

  return renderToString(createElement(Host));
}

test('a combobox over numbers shows the chosen number by its label', () => {
  assert.match(render({ value: 2026 }, { options: years }), /<input[^>]*value="Year 2026"/);
});

test('a multiple combobox over numbers shows each chosen number as a chip', () => {
  const html = render({ value: [2025, 2026] }, { multiple: true, options: years });

  assert.equal(html.match(/data-slot="combobox-chip"/g)?.length, 2);
  assert.match(html, /Year 2025.*Year 2026/);
});

test('until its options first come, a skeleton stands in for the field', () => {
  const html = render({ value: 2026 }, { options: undefined, loadingText: 'Fetching years' });

  assert.match(html, /aria-busy="true"/);
  assert.match(html, /data-slot="control-skeleton"/);
  assert.match(html, />Fetching years</);
  assert.doesNotMatch(html, /data-slot="combobox-input"/);
});
