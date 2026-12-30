import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { test } from 'node:test';

import { checkVariants } from '@jobber-space/components/check-variants';

import { variants } from '../src/variants.ts';

const { resolve: find } = createRequire(import.meta.url);

/** A stylesheet with the ones it imports. */
function read(path) {
  const css = readFileSync(path, 'utf8');
  const imports = [...css.matchAll(/^@import '([^']+)'/gm)].map(([, file]) =>
    read(resolve(dirname(path), file)),
  );

  return [css, ...imports].join('\n');
}

test("the kit's variants and the playground's own have their rules", () => {
  const css = [
    read(find('@jobber-space/components/styles.css')),
    read(new URL('../src/app/variants.css', import.meta.url).pathname),
  ].join('\n');

  assert.deepEqual(checkVariants(variants, css), []);
});
