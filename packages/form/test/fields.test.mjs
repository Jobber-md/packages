import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { CheckboxField } from '../dist/fields/checkbox-field.js';
import { DateField } from '../dist/fields/date-field.js';
import { DateTimeField } from '../dist/fields/date-time-field.js';
import { NumberField } from '../dist/fields/number-field.js';
import { PasswordField } from '../dist/fields/password-field.js';
import { TextField } from '../dist/fields/text-field.js';
import { useForm } from '../dist/use-form.js';

const schema = {
  '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
};

/** A field of a form with these defaults, rendered on the server as a page's first paint. */
function render(defaults, field) {
  function Host() {
    const form = useForm(schema, { defaults, onSubmit: async () => undefined });

    return field(form);
  }

  return renderToString(createElement(Host));
}

test('a text field shows a path of null or undefined as an empty input', () => {
  for (const nickname of [null, undefined]) {
    const html = render({ nickname }, (form) =>
      createElement(TextField, { field: form.field('nickname'), label: 'Nickname', empty: null }),
    );

    assert.match(html, /<input[^>]*value=""/);
  }
});

test('a number field shows an unset path as empty, and a checkbox as unticked', () => {
  const number = render({ seats: undefined }, (form) =>
    createElement(NumberField, { field: form.field('seats'), label: 'Seats', empty: undefined }),
  );
  const box = render({ notify: undefined }, (form) =>
    createElement(CheckboxField, { field: form.field('notify'), label: 'Notify' }),
  );

  assert.match(number, /<input[^>]*value=""/);
  assert.doesNotMatch(box, /aria-checked="true"/);
});

test("a password field names its show button in the app's words", () => {
  const show = (props) =>
    render({ password: '' }, (form) =>
      createElement(PasswordField, { field: form.field('password'), label: 'Passwort', ...props }),
    );

  assert.match(show({}), /<button[^>]*aria-label="Show password"/);

  const html = show({ showLabel: 'Passwort anzeigen' });

  assert.match(html, /<button[^>]*aria-label="Passwort anzeigen"/);
  assert.doesNotMatch(html, /Show password/);
});

for (const { name, Field, value } of [
  { name: 'date', Field: DateField, value: '2026-11-01' },
  { name: 'date and time', Field: DateTimeField, value: '2026-11-01T09:30' },
]) {
  test(`a ${name} field says the format to type in the app's words`, () => {
    const show = (props) =>
      render({ due: value }, (form) =>
        createElement(Field, { field: form.field('due'), label: 'Due', locale: 'de', ...props }),
      );

    assert.match(show({}), /For example \d/);

    const html = show({ exampleText: (example) => `Zum Beispiel ${example}` });

    assert.match(html, /Zum Beispiel \d/);
    assert.doesNotMatch(html, /For example/);
  });

  test(`a ${name} field names its calendar button in the app's words`, () => {
    const show = (due) =>
      render({ due }, (form) =>
        createElement(Field, {
          field: form.field('due'),
          label: 'Due',
          locale: 'de',
          chooseText: (date) => (date === null ? 'Datum wählen' : `Datum wählen, ${date}`),
        }),
      );

    assert.match(show(value), /aria-label="Datum wählen, [^"]*2026"/);
    assert.match(show(null), /aria-label="Datum wählen"/);
    assert.doesNotMatch(show(value), /Choose date/);
  });

  test(`a ${name} field's calendar button is named by itself and by the field's label`, () => {
    const html = render({ due: value }, (form) =>
      createElement(Field, { field: form.field('due'), label: 'Due', locale: 'en-GB' }),
    );
    const label = /<label[^>]*>/.exec(html)[0];
    const labelId = / id="([^"]+)"/.exec(label)[1];
    const button = html.match(/<button[^>]*>/g).find((tag) => tag.includes('aria-label="Choose'));
    const buttonId = / id="([^"]+)"/.exec(button)[1];

    assert.match(button, /aria-label="Choose date, /);
    assert.ok(button.includes(`aria-labelledby="${buttonId} ${labelId}"`));
  });
}
