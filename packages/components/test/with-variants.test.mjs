import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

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

/* The kit's own empty list, as in an app that forgot `withVariants`. */
test('a prop no part takes is said once, where the app gave no lists', async (t) => {
  const hooks = registerHooks({
    resolve: (specifier, context, next) =>
      specifier === '@jobber-space/components/app-variants'
        ? {
            url: new URL('../dist/app-variants/index.js', import.meta.url).href,
            shortCircuit: true,
          }
        : next(specifier, context),
  });
  const { Alert } = await import('../dist/components/alert/index.js');

  hooks.deregister();

  const { mock } = t.mock.method(console, 'error', () => {});

  for (const props of [{ tone: 'danger' }, { tone: 'danger' }, { title: 'x', id: 'y' }]) {
    renderToStaticMarkup(h(Alert, props));
  }

  assert.equal(mock.callCount(), 1);
  assert.match(mock.calls[0].arguments[0], /alert: tone="danger".*withVariants/);
});
