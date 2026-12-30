import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const src = new URL('../src/', import.meta.url);

/** A file's CSS without its comments, which may name what the code may not hold. */
const code = (file) => readFileSync(new URL(file, src), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/*
 * required.css is all an app takes from the kit's CSS, so it can lean on nothing of the app's, and
 * whatever the app writes must win over it.
 */
test('required.css is the only stylesheet, and orders the layers before anything', () => {
  assert.deepEqual(
    readdirSync(src, { recursive: true }).filter((file) => file.endsWith('.css')),
    ['styles/required.css'],
  );
  assert.match(code('styles/required.css').trim(), /^@layer theme, base, components, utilities;/);
});

test('required.css reads no token, weighs nothing and holds no colour', () => {
  const css = code('styles/required.css');

  // `--ui-*` are a part's own, a ring's arcs, which its TSX writes on them; the others are what
  // ui-sdk or the part measures and writes on the element: a popup's room, the chosen segment's box,
  // the sidebar's current item's. A part may have a colour in its name, not in its rules.
  assert.doesNotMatch(
    css.replace(/\[data-slot='[\w-]+'\]/g, ''),
    /var\((?!--ui-|--available-|--segmented-control-indicator-|--active-item-)|color|background|border(?!-box)|font|shadow/,
  );

  for (const [, list] of css.matchAll(/([^{};]+)\{/g)) {
    const selector = list.trim();

    if (!selector.startsWith('@')) {
      assert.match(selector, /^:where\([\s\S]*\)(::before|::after)?$/, selector);
    }
  }
});
