import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkServer, partAttrs, partState } from '@ui-sdk/core/testing';

import { phoneInput } from '../dist/components/phone-input/phone-input.primitive.js';

/* An input with its changes kept: each value, with why it changed. */
function create(options = {}) {
  const changes = [];
  const instance = phoneInput({
    ...options,
    onValueChange: (value, details) => changes.push({ value, reason: details.reason }),
  });

  return { instance, changes, text: () => partAttrs(instance.part('input', {})).value };
}

test('what is typed is grouped as its country writes it and kept as E.164', () => {
  const { instance, changes, text } = create({ defaultCountry: 'MD' });

  try {
    instance.api.typed('69123456', null);

    assert.equal(text(), '691 23 456');
    assert.deepEqual(changes.at(-1), { value: '+37369123456', reason: 'input' });
  } finally {
    instance.destroy();
  }
});

test('a key that would make the number longer than any of its country is refused', () => {
  const { instance, changes, text } = create({
    defaultCountry: 'MD',
    defaultValue: '+37369123456',
  });

  try {
    instance.api.typed('691234567', null);

    assert.equal(text(), '691 23 456');
    assert.equal(changes.length, 0);
  } finally {
    instance.destroy();
  }
});

test('a pasted international number switches the country', () => {
  const { instance, changes } = create({ defaultCountry: 'MD' });

  try {
    assert.equal(instance.api.pasted('+40 712 345 678'), true);
    assert.equal(instance.api.getCountry(), 'RO');
    assert.deepEqual(changes.at(-1), { value: '+40712345678', reason: 'paste' });

    // A national number types in as usual.
    assert.equal(instance.api.pasted('0712 345 678'), false);
  } finally {
    instance.destroy();
  }
});

test('a number its country has none like is invalid once the input is left', () => {
  const reports = [];
  const instance = phoneInput({
    defaultCountry: 'MD',
    onInvalidChange: (invalid) => reports.push(invalid),
  });

  try {
    instance.api.typed('691', null);
    instance.api.left();

    assert.equal(partAttrs(instance.part('input', {}))['aria-invalid'], 'true');
    assert.equal(partState(instance.part('root', {})).invalid, true);

    instance.api.typed('69123456', null);

    assert.equal(partAttrs(instance.part('input', {}))['aria-invalid'], undefined);
    assert.deepEqual(reports, [true, false]);
  } finally {
    instance.destroy();
  }
});

// A controller calls these once the input is mounted; the playground checks it there.
test('its api sets the number and the country, the digits kept', () => {
  const { instance, changes, text } = create({ defaultCountry: 'MD' });
  const controller = instance.api;

  try {
    assert.equal(controller.setValue('+37369123456'), true);
    assert.equal(controller.getValue(), '+37369123456');
    assert.equal(controller.setCountry('ro'), true);
    assert.equal(controller.getCountry(), 'RO');
    // The same digits, grouped as Romania writes them (as far as they go).
    assert.equal(text(), '69123456');
    assert.equal(controller.setCountry('XX'), false);
    assert.deepEqual(
      changes.map((change) => change.reason),
      ['imperative', 'imperative'],
    );
  } finally {
    instance.destroy();
  }
});

test('a controlled value is read afresh when it changes from outside', () => {
  const instance = phoneInput({ value: '', defaultCountry: 'MD' });

  try {
    instance.setOptions({ value: '+37369123456', defaultCountry: 'MD' });

    assert.equal(partAttrs(instance.part('input', {})).value, '691 23 456');
  } finally {
    instance.destroy();
  }
});

test('a value from outside drops the refusal of the number typed before it', () => {
  const reports = [];
  const options = {
    defaultCountry: 'MD',
    onInvalidChange: (invalid) => reports.push(invalid),
  };
  const instance = phoneInput({ ...options, value: '+373691' });

  try {
    instance.api.left();
    assert.equal(partAttrs(instance.part('input', {}))['aria-invalid'], 'true');

    instance.setOptions({ ...options, value: '+37369123456' });

    assert.equal(partAttrs(instance.part('input', {}))['aria-invalid'], undefined);
    assert.deepEqual(reports, [true, false]);
  } finally {
    instance.destroy();
  }
});

test('the countries are limited to the ones given', () => {
  const { instance } = create({ countries: ['MD', 'RO'], defaultCountry: 'MD' });

  try {
    assert.equal(instance.api.setCountry('DE'), false);
    assert.equal(instance.api.setCountry('RO'), true);
  } finally {
    instance.destroy();
  }
});

test('it renders on the server without the browser', () => {
  const html = checkServer(
    phoneInput,
    { defaultValue: '+37369123456' },
    '<root><input as="input"></input></root>',
  );

  assert.match(html, /type="tel"/);
  assert.match(html, /value="691 23 456"/);
});
