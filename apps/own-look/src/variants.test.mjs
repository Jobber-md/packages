import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { checkVariants } from '@jobber-space/components/check-variants';

import { variants } from './variants.ts';

const src = new URL('./', import.meta.url);

const css = readdirSync(src, { recursive: true })
  .filter((file) => file.endsWith('.css'))
  .map((file) => readFileSync(new URL(file, src), 'utf8'))
  .join('\n');

test('every variant of the app has its rule', () => {
  assert.deepEqual(checkVariants(variants, css), []);
});
