import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { FormField } from '../dist/form-field.js';
import { useField, useForm } from '../dist/use-form.js';

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

function makeForm(defaults) {
  let form;

  function Host() {
    form = useForm(schema, { defaults, onSubmit: async () => undefined });

    return null;
  }

  renderToString(createElement(Host));

  return form;
}

/** The binding of a path, to change it and leave it as the person does. */
function bindingOf(form, path) {
  let binding;

  function Probe() {
    binding = useField(form.field(path));

    return null;
  }

  renderToString(createElement(Probe));

  return binding;
}

/** The field as it renders now: its root's tag, and the binding its child was given. */
function render(form, path, props) {
  let given;
  const html = renderToString(
    createElement(FormField, { ...props, field: form.field(path) }, (binding) => {
      given = binding;

      return createElement('i', null, String(binding.value));
    }),
  );

  return { root: /^<[^>]+>/.exec(html)[0], html, given };
}

test('it gives its child the value, the errors and the change of its path', () => {
  const form = makeForm({ contact: 'phone' });
  const { html, given } = render(form, 'contact');

  assert.match(html, /<i>phone<\/i>/);
  assert.equal(given.name, 'contact');
  assert.deepEqual(given.errors, []);

  given.onValueChange('email');
  assert.equal(form.getValues().contact, 'email');
});

test('its root says where the field stands: touched, dirty, invalid', () => {
  const form = makeForm({ contact: 'phone' });

  assert.doesNotMatch(render(form, 'contact').root, /data-(touched|dirty|invalid)/);

  bindingOf(form, 'contact').onValueChange('email');
  bindingOf(form, 'contact').onBlur();
  form.store.core.setControlIssue('contact', { message: 'Choose one.' });

  const { root, given } = render(form, 'contact');

  assert.match(root, /data-touched=""/);
  assert.match(root, /data-dirty=""/);
  assert.match(root, /data-invalid/);
  assert.deepEqual(given.errors, ['Choose one.']);
});

test("the Field's other props go on its root", () => {
  const { root } = render(makeForm({ contact: 'phone' }), 'contact', {
    orientation: 'responsive',
    className: 'wide',
    disabled: true,
  });

  assert.match(root, /data-orientation="responsive"/);
  assert.match(root, /class="[^"]*wide/);
  assert.match(root, /data-disabled/);
});
