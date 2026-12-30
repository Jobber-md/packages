import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { test } from 'node:test';

import { checkVariants } from '@jobber-space/components/check-variants';

import { variants } from '../src/variants.ts';

/** A stylesheet with the ones it imports. */
function read(path, skip) {
  const css = readFileSync(path, 'utf8');
  const imports = [...css.matchAll(/^@import '(\.[^']+)'/gm)]
    .map(([, file]) => resolve(dirname(path), file))
    .filter((file) => !skip?.test(file))
    .map((file) => read(file, skip));

  return [css, ...imports].join('\n');
}

const globals = new URL('../src/app/globals.css', import.meta.url).pathname;

// Without the themes: a rule one of them has would hide that the look has none.
test('every variant has its rule in the look, and every rule its variant', () => {
  assert.deepEqual(checkVariants(variants, read(globals, /\/themes\//)), []);
});

test('a theme names no variant that is not in the list', () => {
  assert.deepEqual(checkVariants(variants, read(globals)), []);
});
