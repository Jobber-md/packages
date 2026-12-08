/*
 * The engine by this package's name (src/index.ts) in a package that owns texts and depends on this
 * one alone: `i18n-messages` (bin/, the engine's command) adds its keys through it, and TypeScript
 * checks them as the engine's.
 *
 * Run: pnpm --filter @jobber-space/i18n-next test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { compileMessages } from '@jobber-space/i18n/compiler';

import * as engineByName from '../dist/index.js';

const PACKAGE = fileURLToPath(new URL('..', import.meta.url));
const COMMAND = fileURLToPath(new URL('../bin/i18n-messages.mjs', import.meta.url));
const TSC = fileURLToPath(new URL('../node_modules/.bin/tsc', import.meta.url));
const folders: string[] = [];

after(() => {
  for (const folder of folders) {
    rmSync(folder, { recursive: true, force: true });
  }
});

/**
 * A package with texts in en and ro (a rich one among them, which needs `Tag`), the given
 * dependencies, and this package installed in its node_modules, as an app's workspace links it.
 */
function makePackage(dependencies: Record<string, string>): string {
  // Its real path, as the compiler gives it (macOS's tmpdir is a link).
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'i18n-next-engine-')));

  folders.push(root);
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({
      name: '@example/ui',
      dependencies,
      i18n: { locales: ['en', 'ro'], messages: 'messages' },
    }),
  );

  for (const [locale, title, terms] of [
    ['en', 'Hello {name}', 'Read <b>the terms</b>'],
    ['ro', 'Salut {name}', 'Citește <b>termenii</b>'],
  ] as const) {
    mkdirSync(path.join(root, 'messages', locale), { recursive: true });
    writeFileSync(
      path.join(root, 'messages', locale, 'home.json'),
      JSON.stringify({ title, terms }),
    );
  }

  mkdirSync(path.join(root, 'node_modules/@jobber-space'), { recursive: true });
  symlinkSync(PACKAGE, path.join(root, 'node_modules/@jobber-space/i18n-next'), 'dir');

  return root;
}

const values = (root: string) => readFileSync(path.join(root, 'src/generated/values.ts'), 'utf8');

test("the keys of a package that depends on this one alone are added through it, by this package's command", () => {
  const root = makePackage({ '@jobber-space/i18n-next': '*' });
  const { status, stderr } = spawnSync(process.execPath, [COMMAND], {
    cwd: root,
    encoding: 'utf8',
  });

  assert.equal(status, 0, stderr);

  assert.match(values(root), /^import type \{ Tag \} from '@jobber-space\/i18n-next';$/m);
  assert.match(values(root), /^declare module '@jobber-space\/i18n-next' \{$/m);
});

test('a package that depends on the engine too adds them to the engine, as before', () => {
  const root = makePackage({ '@jobber-space/i18n': '*', '@jobber-space/i18n-next': '*' });

  compileMessages({ root });

  assert.match(values(root), /^declare module '@jobber-space\/i18n' \{$/m);
});

test("the package's own type check takes its keys and refuses others", () => {
  const root = makePackage({ '@jobber-space/i18n-next': '*' });

  compileMessages({ root });
  writeFileSync(
    path.join(root, 'src/title.ts'),
    [
      "import { m, type MessageKey } from '@jobber-space/i18n-next';",
      '',
      "export const title = m('home.title', { name: 'Ana' });",
      "export const terms: MessageKey = 'home.terms';",
      '// @ts-expect-error -- a key the texts lack.',
      "export const missing: MessageKey = 'home.missing';",
      "// @ts-expect-error -- a value the text names and doesn't get.",
      "export const bare = m('home.title');",
      '',
    ].join('\n'),
  );

  writeFileSync(
    path.join(root, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        module: 'esnext',
        moduleResolution: 'bundler',
        target: 'es2022',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        types: [],
      },
      include: ['src'],
    }),
  );

  const { status, stdout } = spawnSync(TSC, ['-p', root], { encoding: 'utf8' });

  assert.equal(status, 0, stdout);
});

test("the engine by this package's name is the engine's: each of its values, by name", async () => {
  const engine = await import('@jobber-space/i18n');
  const registry = await import('@jobber-space/i18n/registry');
  const registryByName = await import('../dist/registry.js');

  assert.equal(engineByName.m, engine.m);
  assert.equal(engineByName.codeKey, engine.codeKey);
  // Re-exported by name, not `export *`: a value the engine adds is added here too.
  assert.deepEqual(Object.keys(engineByName).toSorted(), Object.keys(engine).toSorted());
  assert.deepEqual(Object.keys(registryByName).toSorted(), Object.keys(registry).toSorted());
});
