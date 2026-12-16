import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { inputs, themeKeys } from '../dist/styles/tokens.js';
import { colorTokens, componentTokens } from '../dist/theme/index.js';
import { resolveTheme } from '../dist/theme/resolve-theme.js';
import { scaleTokens } from '../dist/theme/scale-tokens.js';
import { sizeFamilies } from '../dist/theme/size-families.js';

/*
 * What an app's theme.config may name, held the same as the kit's CSS: a step or a property no rule
 * reads would set nothing, in silence, and one left out couldn't be set from the file.
 */
const src = new URL('../src/', import.meta.url);

const read = (file) => readFileSync(new URL(file, src), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const css = readdirSync(src, { recursive: true })
  .filter((file) => file.endsWith('.css'))
  .map((file) => read(file.replaceAll('\\', '/')))
  .join('\n')
  .replace(/\s+/g, ' ');

test("`scales` has every step of the kit's scales, and no colour, dial or animation", () => {
  const colors = new Set([
    ...colorTokens.map(({ name }) => name),
    ...resolveTheme({ mode: 'advanced' }).values.keys(),
  ]);
  const steps = themeKeys
    .map(([, token]) => token)
    .filter((name) => !colors.has(name) && !/^(?:animate|background-image)-/.test(name))
    // The families are set under names of their own, which these read.
    .map((name) => name.replace(/^font-(sans|mono)$/, 'font-family-$1'));

  assert.ok(inputs.includes('font-scale'));
  assert.deepEqual([...scaleTokens].toSorted(), [...new Set([...steps, 'font-scale'])].toSorted());

  const tokens = read('styles/tokens.css');

  for (const name of scaleTokens) {
    assert.ok(
      new RegExp(`--${name}:\\s|var\\(--${name},`).test(tokens),
      `--${name} is in tokens.css`,
    );
  }
});

const sizeNames = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];

const sized = new RegExp(`^(.*)-(${sizeNames.join('|')})$`);

test("`sizes` has what each family takes by size, and the kit's own sizes", () => {
  // `--ui-button-height: var(--button-height-sm, …)`: a family's property, and the size it is for.
  const found = {};

  for (const [, own, name] of css.matchAll(/--ui-([a-z-]+): var\( ?--([a-z\d-]+),/g)) {
    const [, base, size] = sized.exec(name) ?? [];

    if (base === own) {
      (found[own] ??= new Set()).add(size);
    }
  }

  // Toggle and Switch take the kit's sizes alone.
  const families = Object.values(sizeFamilies);
  const taken = Object.keys(found).filter((name) => !/^(?:toggle|switch)-/.test(name));

  assert.deepEqual(
    taken.toSorted(),
    families
      .flatMap(({ prefix, properties }) => properties.map((property) => `${prefix}-${property}`))
      .toSorted(),
  );

  for (const { prefix, properties, kit } of families) {
    for (const property of properties) {
      for (const size of found[`${prefix}-${property}`]) {
        assert.ok(kit.includes(size), `${prefix} has ${size}`);
      }
    }
  }
});

test('a family in `sizes` is one whose `size` prop an app can add to', () => {
  const source = readdirSync(new URL('components/', src), { recursive: true })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => read(`components/${file.replaceAll('\\', '/')}`))
    .join('\n');
  const keys = [...source.matchAll(/Extended<[^;]*?'(\w+)Size'\s*>/g)].map(([, name]) => name);

  assert.deepEqual([...new Set(keys)].toSorted(), Object.keys(sizeFamilies).toSorted());
});

test('a part a size is written for is there in the CSS', () => {
  for (const { within } of Object.values(sizeFamilies)) {
    if (within) {
      assert.ok(css.includes(`[data-slot='${within.root}'][data-size=`), within.root);
      assert.ok(css.includes(`[data-slot='${within.part}']`), within.part);
    }
  }
});

test("no token's name is both a step of a scale and a component's variable", () => {
  const steps = new Set(scaleTokens);

  assert.deepEqual(
    componentTokens.filter(({ name }) => steps.has(name)),
    [],
  );
});
