import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

/*
 * editor.css is plain CSS on the components' tokens, as theirs is: none of Tailwind's syntax, so it
 * builds the same with Tailwind or without it. A token with a wrong name is no error in CSS, only a
 * look that drops silently, so each one it reads must be the components' or its own.
 */
const read = (file) =>
  readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const css = read('../src/editor.css');

test('editor.css holds nothing of Tailwind', () => {
  assert.doesNotMatch(
    css,
    /@(apply|utility|theme|variant|custom-variant|source)\b|theme\(|--spacing\(|--tw-/,
  );
});

test('editor.css reads tokens that are there', () => {
  const styles = '../../components/src/styles/';
  const tokens = read(`${styles}tokens.css`) + read(`${styles}themes/default.css`) + css;
  const names = [...css.matchAll(/var\((--[\w-]+)/g)].map(([, name]) => name);

  assert.ok(names.length > 20);
  assert.deepEqual(
    names.filter((name) => !new RegExp(`${name}\\s*:`).test(tokens)),
    [],
  );
});
