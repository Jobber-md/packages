import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

/*
 * The kit's CSS without Tailwind (docs/plain-css-proposal.md, 2.8): a file in plain CSS holds
 * none of Tailwind's syntax, so it builds the same with Tailwind or without it. Until step 5 the
 * list holds the files moved so far, a group at a time; then it is every file styles.css imports.
 */
const plain = [
  'styles/base.css',
  'components/alert/alert.css',
  'components/badge/badge.css',
  'components/button/button.css',
  'components/checkbox/checkbox.css',
  'components/checkbox-group/checkbox-group.css',
  'components/choice-card/choice-card.css',
  'components/date-input/date-input.css',
  'components/field/field.css',
  'components/fieldset/fieldset.css',
  'components/form/form.css',
  'components/icon-tile/icon-tile.css',
  'components/input/input.css',
  'components/input-group/input-group.css',
  'components/number-input/number-input.css',
  'components/otp-input/otp-input.css',
  'components/password-input/password-input.css',
  'components/phone-input/phone-input.css',
  'components/radio/radio.css',
  'components/radio-group/radio-group.css',
  'components/slider/slider.css',
  'components/status/status.css',
  'components/switch/switch.css',
  'components/textarea/textarea.css',
];

const src = new URL('../src/', import.meta.url);

/** A file's CSS without its comments, which may name what the code may not hold. */
const code = (file) => readFileSync(new URL(file, src), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const tailwind = /@(apply|utility|theme|variant|custom-variant|source)\b|theme\(|--spacing\(|--tw-/;

test('a file in plain CSS holds nothing of Tailwind', () => {
  for (const file of plain) {
    assert.doesNotMatch(code(file), tailwind, file);
  }
});

test('every plain file is one styles.css imports', () => {
  const imports = code('styles/styles.css');

  for (const file of plain) {
    const path = file.startsWith('styles/') ? file.replace('styles/', './') : `../${file}`;

    assert.ok(imports.includes(`'${path}'`), `styles.css imports ${file}`);
  }
});

/*
 * base.css stands in for Tailwind's reset on a page without one. It may touch the kit's parts
 * alone, and it must weigh nothing, or it would win over a rule an app writes for an element.
 */
test("base.css styles the kit's parts alone, with no weight", () => {
  const css = code('styles/base.css').replace(/@layer base \{/, '');
  const selectors = [...css.matchAll(/([^{}]+)\{/g)].flatMap(([, list]) =>
    list
      .trim()
      .split(/,\s*(?![^(]*\))/)
      .map((selector) => selector.trim()),
  );

  assert.ok(selectors.length > 10);

  for (const selector of selectors) {
    assert.match(selector, /^(:where\((?:[^()]|\([^()]*\))*\))+(::[\w-]+)?$/, selector);
    assert.match(selector, /\[data-slot\]/, selector);
  }
});
