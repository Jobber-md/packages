import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { inputs, themeKeys } from '../dist/styles/tokens.js';
import { colorTokens, componentTokens } from '../dist/theme/index.js';
import { resolveTheme } from '../dist/theme/resolve-theme.js';
import { scaleTokens } from '../dist/theme/scale-tokens.js';

/*
 * What an app's theme.config may name, held the same as the kit's CSS: a step or a property no rule
 * reads would set nothing, in silence, and one left out couldn't be set from the file.
 */
const src = new URL('../src/', import.meta.url);

const read = (file) => readFileSync(new URL(file, src), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test("`scales` has every step of the kit's scales, and no colour, dial or animation", () => {
  const colors = new Set([
    ...colorTokens.map(({ name }) => name),
    ...resolveTheme({ mode: 'advanced' }).keys(),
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

test("no token's name is both a step of a scale and a component's variable", () => {
  const steps = new Set(scaleTokens);

  assert.deepEqual(
    componentTokens.filter(({ name }) => steps.has(name)),
    [],
  );
});
