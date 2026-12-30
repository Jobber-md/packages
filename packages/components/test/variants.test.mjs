import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { themeVariants } from '../dist/variants/index.js';

/*
 * What the parts take and what the theme has a look for are written in two places. The values are
 * held to the CSS by `checkVariants` (check-variants.test.mjs); here the slots and the axes are.
 */

const src = new URL('../src/components/', import.meta.url);

const modules = readdirSync(src, { recursive: true })
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => [file, readFileSync(new URL(file, src), 'utf8')]);

test("the theme's lists are by the slots and the axes the parts take", () => {
  const taken = modules.flatMap(([, text]) =>
    [...text.matchAll(/SlotVariant<\s*'([\w-]+)',\s*'(\w+)',?\s*>/g)].map(([, slot, axis]) => ({
      slot,
      axis,
    })),
  );
  const toned = modules.flatMap(([, text]) =>
    [...text.matchAll(/\bTone<'([\w-]+)'>/g)].map(([, slot]) => ({ slot, axis: 'tone' })),
  );
  const { tone, ...slots } = themeVariants;
  const listed = Object.entries(slots).flatMap(([slot, lists]) =>
    Object.keys(lists)
      .filter((axis) => axis !== 'plain')
      .map((axis) => `${slot} ${axis}`),
  );
  const names = (found) => [...new Set(found.map(({ slot, axis }) => `${slot} ${axis}`))];

  assert.ok(tone.length > 0);

  // A part with no tones of its own in the theme takes the ones for every part.
  assert.deepEqual(
    new Set(listed.filter((name) => !name.endsWith(' tone'))),
    new Set(names(taken.filter(({ axis }) => axis !== 'tone'))),
  );
  assert.deepEqual(
    listed.filter((name) => name.endsWith(' tone') && !names([...taken, ...toned]).includes(name)),
    [],
  );
});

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
