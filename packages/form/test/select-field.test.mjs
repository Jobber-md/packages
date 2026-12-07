import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { SelectField } from '../dist/fields/select-field.js';
import { useForm } from '../dist/use-form.js';

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

const weekdays = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
];

/** A select of a form with these defaults, rendered on the server as a page's first paint. */
function render(defaults, props) {
  function Host() {
    const form = useForm(schema, { defaults, onSubmit: async () => undefined });

    return createElement(SelectField, { field: form.field('value'), label: 'Value', ...props });
  }

  return renderToString(createElement(Host));
}

/** The text the trigger shows. */
function shown(html) {
  return html.match(/data-slot="select-value"[^>]*>(.*?)<\/span>/)?.[1];
}

test('a select over numbers shows the chosen number by its label', () => {
  assert.equal(shown(render({ value: 2 }, { options: weekdays })), 'Tuesday');
});

test('a select over yes and no shows `false` as chosen, not as none', () => {
  const options = [
    { value: true, label: 'Paid' },
    { value: false, label: 'Unpaid' },
  ];

  assert.equal(shown(render({ value: false }, { options, emptyLabel: 'Either' })), 'Unpaid');
  assert.equal(shown(render({ value: null }, { options, emptyLabel: 'Either' })), 'Either');
});

test('a multiple select shows every chosen label, and an unset list as none', () => {
  const html = render({ value: [1, 3] }, { multiple: true, options: weekdays });

  assert.match(shown(html), /Monday.*Wednesday/);
  assert.doesNotMatch(shown(html), /Tuesday/);
  assert.doesNotMatch(
    shown(render({ value: undefined }, { multiple: true, options: weekdays })),
    /day/,
  );
});
