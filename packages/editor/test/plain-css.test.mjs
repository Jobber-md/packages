import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { componentTokens } from '../../components/test/component-tokens.mjs';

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
  const all = css + read('../src/editor.look.css');
  const tokens =
    read(`${styles}tokens.css`) +
    read(`${styles}themes/default.css`) +
    read(`${styles}tones.css`) +
    // A tool that is a toggle sizes its icon as the toggle does.
    read('../../components/src/components/toggle/toggle.css') +
    all;
  // A part's own variable (`--alert-bg`) is set by an app alone, so it is read with a fallback.
  const parts = new Set(componentTokens().map(({ name }) => name));
  const names = [...all.matchAll(/var\((--[\w-]+)\s*(,?)/g)];

  assert.ok(names.length > 20);
  assert.deepEqual(
    names
      .filter(
        ([, name, fallback]) =>
          !new RegExp(`${name}\\s*:`).test(tokens) && !(fallback && parts.has(name.slice(2))),
      )
      .map(([, name]) => name),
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

/* An icon is an empty element: one with no drawing would be a gap nobody notices. */
test('every icon of the editor has its drawing in editor.css', () => {
  const [, list] = /EditorIconName =([^;]*);/.exec(read('../src/editor-icon.tsx'));
  const names = [...list.matchAll(/'(\w+)'/g)].map(([, name]) => name);

  assert.ok(names.length > 20);
  assert.deepEqual(
    names.filter((name) => !css.includes(`[data-icon='${name}']`)),
    [],
  );
});
