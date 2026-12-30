import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const src = new URL('../src/components/', import.meta.url);

const modules = readdirSync(src, { recursive: true })
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => [file, readFileSync(new URL(file, src), 'utf8')]);

test('no part writes a variant, a tone, a size or a layout it is not given', () => {
  const found = modules.filter(
    ([file, text]) =>
      file.endsWith('.tsx') &&
      /^ *(export function .*)?\b(variant|tone|size|layout) = '/m.test(text),
  );

  assert.deepEqual(
    found.map(([file]) => file),
    [],
  );
});
