/*
 * The move of an app to 0.1.0 (codemod/0.1.mjs): what it rewrites, what it leaves alone and what it
 * lists for a person.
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
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { moveManifest, moveSource } from '../codemod/0.1.mjs';

const moved = (source, options) => moveSource(source, options).source;

test("the app's navigation and languages come from the package", () => {
  assert.equal(
    moved("import { Link, redirect } from '#/i18n/navigation';"),
    "import { Link, redirect } from '@jobber-space/i18n-next/navigation';",
  );
  assert.equal(
    moved('import type { Locale } from "../generated/locales.ts";'),
    'import type { Locale } from "@jobber-space/i18n-next/locales";',
  );
  assert.equal(
    moved("export { type Href, Link as AppLink } from '@/i18n/navigation';"),
    "export { type Href, Link as AppLink } from '@jobber-space/i18n-next/navigation';",
  );
});

test("a name of the app's own stays where it is", () => {
  assert.equal(
    moved("import { Link, toOrders, localPath } from '#/i18n/navigation';", {
      ownNavigation: new Set(['localPath']),
    }),
    [
      "import { Link } from '@jobber-space/i18n-next/navigation';",
      "import { toOrders, localPath } from '#/i18n/navigation';",
    ].join('\n'),
  );

  const other = "import { Link } from '#/components/navigation';";

  assert.equal(moved(other), other);
});

test('a package that is no Next app keeps its generated languages', () => {
  const source = "import { locales } from './generated/locales.ts';";

  assert.equal(moved(source, { next: false }), source);
});

test("the engine's names come from the engine", () => {
  assert.equal(
    moved("import { languageName } from '@jobber-space/i18n-next/language-name';"),
    "import { languageName } from '@jobber-space/i18n';",
  );
  assert.equal(
    moved("import { m } from '@jobber-space/i18n-next';", { next: false }),
    "import { m } from '@jobber-space/i18n';",
  );
});

test('what a person moves is listed', () => {
  const { left } = moveSource('const route = routeRequestLocale(request);');

  assert.equal(left.length, 1);
  assert.match(left[0], /localeProxy/);
  assert.deepEqual(moveSource('const t = useTranslations();').left, []);
});

test('package.json: the settings that are gone, and the scripts of a Next app', () => {
  const manifest = {
    name: '@example/app',
    scripts: {
      build: 'i18n-messages && next build',
      typecheck: 'next typegen && i18n-messages && tsc --noEmit',
    },
    i18n: { messages: 'messages', catalog: '.i18n', generateLocales: true },
  };

  assert.deepEqual(moveManifest(manifest, { next: true }), {
    name: '@example/app',
    scripts: { build: 'next build', typecheck: 'next typegen && tsc --noEmit' },
    i18n: { messages: 'messages' },
  });
  assert.deepEqual(moveManifest(manifest, { next: false }), {
    ...manifest,
    i18n: { messages: 'messages', app: true },
  });
  assert.deepEqual(moveManifest({ name: '@example/ui' }, { next: false }), {
    name: '@example/ui',
  });
});

test('run by its path in node_modules, a link to the package under pnpm', () => {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'i18n-next-codemod-')));

  try {
    const manifest =
      '{ "name": "@example/app", "files": ["dist"], "i18n": { "messages": "messages" } }\n';

    mkdirSync(path.join(root, 'node_modules/@jobber-space'), { recursive: true });
    mkdirSync(path.join(root, 'src/generated'), { recursive: true });
    symlinkSync(
      fileURLToPath(new URL('..', import.meta.url)),
      path.join(root, 'node_modules/@jobber-space/i18n-next'),
      'dir',
    );
    writeFileSync(path.join(root, 'package.json'), manifest);
    writeFileSync(path.join(root, 'next.config.ts'), 'export default {};\n');
    writeFileSync(path.join(root, 'src/page.tsx'), "import { Link } from '#/i18n/navigation';\n");

    const run = spawnSync(
      process.execPath,
      ['node_modules/@jobber-space/i18n-next/codemod/0.1.mjs', '.'],
      { cwd: root, encoding: 'utf8' },
    );

    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /1 file\(s\) changed/);
    assert.match(readFileSync(path.join(root, 'src/page.tsx'), 'utf8'), /i18n-next\/navigation/);
    // Nothing of it moved, so it is as it was written.
    assert.equal(readFileSync(path.join(root, 'package.json'), 'utf8'), manifest);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
