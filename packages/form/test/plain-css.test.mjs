import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (file) =>
  readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/* The package's only stylesheet: the look is the app's, and whatever it writes must win over it. */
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
