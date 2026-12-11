import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { PhoneInput } from '../dist/components/phone-input/phone-input.js';
import { Select, SelectTrigger, SelectValue } from '../dist/components/select/select.js';

/*
 * Select and PhoneInput draw their look from select.css and phone-input.css, keyed on the
 * elements' slots and data attributes: these hold what the CSS reads.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

const items = [
  { value: null, label: 'All statuses' },
  { value: 'open', label: 'Open' },
];

test("SelectTrigger: md by default, its size and className on the element, no class of the kit's", () => {
  assert.match(
    render(Select, { items }, h(SelectTrigger)),
    /<button data-size="md" data-slot="select-trigger"/,
  );

  const html = render(Select, { items }, h(SelectTrigger, { size: 'sm', className: 'w-48' }));

  assert.match(html, /<button data-size="sm" class="w-48" data-slot="select-trigger"/);
  assert.doesNotMatch(html.replace(/<svg[^>]*>/g, '').replace(/ class="w-48"/, ''), / class=/);
});

test('SelectValue: `data-none` while the null option is chosen, and only then', () => {
  assert.match(
    render(Select, { items, defaultValue: null }, h(SelectTrigger)),
    /<span data-slot="select-value"[^>]*data-none=""/,
  );
  assert.doesNotMatch(
    render(Select, { items, defaultValue: 'open' }, h(SelectTrigger)),
    /data-none/,
  );
});

test("SelectValue: a className function still gets the null option's value as null", () => {
  const html = render(
    Select,
    { items, defaultValue: null },
    h(
      SelectTrigger,
      null,
      h(SelectValue, { className: (state) => `value-${String(state.value)}` }),
    ),
  );

  assert.match(html, /class="value-null"/);
});

test('PhoneInput: slots of its own over the Select and InputGroup it renders', () => {
  const html = render(PhoneInput, { size: 'lg', defaultCountry: 'MD', 'aria-label': 'Phone' });

  assert.match(html, /^<div data-size="lg" data-slot="phone-input">/);
  assert.match(html, /data-slot="phone-input-country-field"/);
  assert.match(html, /<button [^>]*data-slot="phone-input-country"/);
  assert.match(html, /data-slot="phone-input-dial"/);
  assert.match(html, /data-slot="input-group-input"/);
  assert.doesNotMatch(html, /data-slot="select-trigger"|data-slot="input-group"/);
});
