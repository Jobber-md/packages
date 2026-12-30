import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { test } from 'node:test';

import { checkVariants } from '@jobber-space/components/check-variants';

import { variants } from '../src/variants.ts';

/** A stylesheet with the ones it imports. */
function read(path) {
  const css = readFileSync(path, 'utf8');
  const imports = [...css.matchAll(/^@import '(\.[^']+)'/gm)].map(([, file]) =>
    read(resolve(dirname(path), file)),
  );

  return [css, ...imports].join('\n');
}

test('every variant has its rule, and every rule its variant', () => {
  const css = read(new URL('../src/app/globals.css', import.meta.url).pathname);

  assert.deepEqual(checkVariants(variants, css), []);
});
