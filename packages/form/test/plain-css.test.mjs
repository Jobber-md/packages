import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

/*
 * form.css is plain CSS on the components' tokens, as theirs is: none of Tailwind's syntax, so it
 * builds the same with Tailwind or without it. A token with a wrong name is no error in CSS, only a
 * look that drops silently, so each one it reads must be the components' or its own.
 */
const read = (file) =>
  readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const css = read('../src/form.css');

test('form.css holds nothing of Tailwind', () => {
  assert.doesNotMatch(
    css,
    /@(apply|utility|theme|variant|custom-variant|source)\b|theme\(|--spacing\(|--tw-/,
  );
});

test('form.css reads tokens that are there', () => {
  const styles = '../../components/src/styles/';
  const tokens = read(`${styles}tokens.css`) + read(`${styles}themes/default.css`) + css;
  const names = [...css.matchAll(/var\((--[\w-]+)/g)].map(([, name]) => name);

  assert.ok(names.length > 1);
  assert.deepEqual(
    names.filter((name) => !new RegExp(`${name}\\s*:`).test(tokens)),
    [],
  );
});

/* All an app with a look of its own takes of ours: whatever it writes must win over it. */
test('required.css reads no token, weighs nothing and holds no colour', () => {
  const required = read('../src/required.css');

  assert.doesNotMatch(
    required.replace(/\[data-slot='[\w-]+'\]/g, ''),
    /var\(|color|background|border(?!-(box|width: 0))|font|shadow/,
  );

  for (const [, list] of required.matchAll(/([^{};]+)\{/g)) {
    const selector = list.trim();

    if (!selector.startsWith('@')) {
      assert.match(selector, /^:where\([\s\S]*\)(::before)?$/, selector);
    }
  }
});
