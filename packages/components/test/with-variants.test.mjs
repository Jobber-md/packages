import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Alert } from '../dist/components/alert/index.js';
import { withVariants } from '../dist/next/index.js';

const alias = { '@jobber-space/components/app-variants': './src/variants.ts' };

test("withVariants puts the app's lists in the kit's place, beside what the config has", () => {
  const config = { reactCompiler: true, turbopack: { rules: {}, resolveAlias: { a: './b.ts' } } };

  assert.deepEqual(withVariants(config, './src/variants.ts'), {
    reactCompiler: true,
    turbopack: { rules: {}, resolveAlias: { a: './b.ts', ...alias } },
  });
  assert.deepEqual(withVariants({}, './src/variants.ts'), { turbopack: { resolveAlias: alias } });
});

test('withVariants takes the function another plugin returns', async () => {
  const config = withVariants(async (phase) => ({ distDir: phase }), './src/variants.ts');

  assert.deepEqual(await config('dev'), { distDir: 'dev', turbopack: { resolveAlias: alias } });
});

/* Nothing here puts an app's lists in place, as in an app that forgot to. */
test('a prop no part takes is said once, where the app gave no lists', (t) => {
  const { mock } = t.mock.method(console, 'error', () => {});

  for (const props of [{ density: 'compact' }, { density: 'compact' }, { title: 'x', tone: 'y' }]) {
    renderToStaticMarkup(h(Alert, props));
  }

  assert.equal(mock.callCount(), 1);
  assert.match(mock.calls[0].arguments[0], /alert: density="compact".*withVariants/);
});
