/*
 * The loader of the engine (`@jobber-space/i18n/loader`) with the options withI18n gives it, in a
 * package that depends on this one and not on the engine: its keys bring their texts through
 * `@jobber-space/i18n-next/registry` (src/registry.ts), the engine's registry by this name.
 *
 * Run: pnpm --filter @jobber-space/i18n-next test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';

import loader from '@jobber-space/i18n/loader';

import * as registry from '../dist/registry.js';

const folders: string[] = [];

after(() => {
  for (const folder of folders) {
    rmSync(folder, { recursive: true, force: true });
  }
});

/** A catalog with one key, and a package with the given dependencies naming it in a module. */
function makeProject(
  dependencies: Record<string, string>,
  { installed = false, ownsTexts = false } = {},
): { catalog: string; module: string } {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'i18n-next-registry-')));
  const catalog = path.join(root, '.i18n');
  const directory = installed
    ? path.join(root, 'node_modules/@example/ui')
    : path.join(root, 'packages/ui');

  folders.push(root);
  mkdirSync(path.join(catalog, 'keys/home'), { recursive: true });
  writeFileSync(
    path.join(catalog, 'keys.json'),
    JSON.stringify({ keys: ['home.title'], groups: ['home'] }),
  );
  writeFileSync(path.join(catalog, 'keys/home/title.js'), 'export default ["Hello","Salut"];\n');
  mkdirSync(path.join(directory, 'src'), { recursive: true });
  writeFileSync(
    path.join(directory, 'package.json'),
    JSON.stringify({
      name: '@example/ui',
      dependencies,
      ...(ownsTexts && { i18n: { messages: 'messages' } }),
    }),
  );

  return { catalog, module: path.join(directory, 'src/title.ts') };
}

/** The loader on `source` at `file`, with withI18n's options. */
function load(file: string, catalog: string, source: string): string {
  const context = {
    resourcePath: file,
    getOptions: () => ({
      sources: [{ directory: catalog }],
      packages: ['@jobber-space/i18n-next'],
    }),
    addDependency: () => {},
  };

  return (loader as (this: typeof context, source: string) => string).call(context, source);
}

const SOURCE = "export const title = t('home.title');\n";

test('a package that depends on this one alone gets its texts through its registry', () => {
  const { catalog, module } = makeProject({ '@jobber-space/i18n-next': '*' });
  const output = load(module, catalog, SOURCE);

  assert.match(output, /from '@jobber-space\/i18n-next\/registry'/);
  assert.match(output, /__message\('home\.title', \["Hello","Salut"\]\)/);
});

test('an installed package that owns texts and depends on this one alone gets them too', () => {
  const { catalog, module } = makeProject(
    { '@jobber-space/i18n-next': '*' },
    { installed: true, ownsTexts: true },
  );

  assert.match(load(module, catalog, SOURCE), /from '@jobber-space\/i18n-next\/registry'/);
});

test('a package that depends on neither is left as it is', () => {
  const { catalog, module } = makeProject({ react: '*' });

  assert.equal(load(module, catalog, SOURCE), SOURCE);
});

test("the registry by this package's name is the engine's", async () => {
  const engine = await import('@jobber-space/i18n/registry');

  assert.equal(registry.message, engine.message);
  assert.equal(registry.messages, engine.messages);
});
