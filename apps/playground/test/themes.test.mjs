import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const src = new URL('../src/', import.meta.url);

const read = (file) => readFileSync(new URL(file, src), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const themes = readdirSync(new URL('themes/', src)).map((file) => file.replace('.css', ''));

test('the themes to choose from are the files, beside the default', () => {
  const [, values] = /values: \[([^\]]*)\]/.exec(read('shell/playground-theme.ts'));

  assert.deepEqual(
    new Set([...values.matchAll(/'([^']+)'/g)].map(([, name]) => name)),
    new Set(['default', ...themes]),
  );
});

/** What a stylesheet declares, a custom property with its values. */
const declared = (css) => [...css.matchAll(/(--[a-z][\w-]*)\s*:/g)].map(([, name]) => name);

for (const theme of themes) {
  const css = read(`themes/${theme}.css`);

  // A token's name mistyped is no error in CSS: the default look would show through.
  test(`${theme}: a token it sets is the look's, or one it reads itself`, () => {
    const tokens = new Set(declared(read('app/tokens.css')));

    assert.deepEqual(
      declared(css).filter((name) => !tokens.has(name) && !css.includes(`var(${name})`)),
      [],
    );
  });

  test(`${theme}: every rule is under its data-theme`, () => {
    const selectors = [...css.matchAll(/^(?: {2})?(\[data-[^{]*?)\s*\{/gm)].map(([, name]) => name);

    assert.ok(selectors.length > 2);

    for (const selector of selectors) {
      assert.ok(selector.startsWith(`[data-theme='${theme}']`), selector);
    }
  });
}
