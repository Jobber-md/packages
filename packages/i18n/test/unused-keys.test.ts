/*
 * `i18n-messages --unused` (scripts/compiler.mjs, `unusedMessages`): the keys of an owner's own
 * texts that no source names, its own code's or that of a package of the workspace that depends on
 * it. A use is what the loader takes as one: a key or a group written as a string, a template's
 * beginning, and the code `codeKey` spells as a key.
 *
 * Run: pnpm --filter @jobber-space/i18n test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { unusedMessages } from '../scripts/compiler.mjs';

const folders: string[] = [];

after(() => {
  for (const folder of folders) {
    rmSync(folder, { recursive: true, force: true });
  }
});

/** Writes `files` under `root`, a JSON value as JSON. */
function write(root: string, files: Record<string, unknown>) {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(
      path.join(root, file),
      typeof content === 'string' ? content : JSON.stringify(content),
    );
  }
}

/**
 * A workspace in en and ro: a package of contracts with its error texts, an app that depends on it
 * with texts of its own and letters, and a package that depends on neither.
 */
function workspace(): string {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'i18n-unused-')));

  folders.push(root);
  write(root, {
    'pnpm-workspace.yaml': "packages:\n  - 'packages/*'\n",
    'package.json': { name: 'example', private: true, i18n: { locales: ['en', 'ro'] } },

    'packages/contracts/package.json': {
      name: '@example/contracts',
      dependencies: { '@jobber-space/i18n': '*' },
      i18n: { messages: 'messages' },
    },
    'packages/contracts/messages/en/errors.json': {
      'order-closed': 'The order is closed',
      'material-category': { create: 'The category is not created' },
      'never-sent': 'Never sent',
    },
    'packages/contracts/src/index.ts': [
      "import { m } from '@jobber-space/i18n';",
      '',
      "export const closed = m('errors.order-closed');",
      '',
    ].join('\n'),

    'packages/web/package.json': {
      name: '@example/web',
      dependencies: { '@example/contracts': 'workspace:*', '@jobber-space/i18n': '*' },
      i18n: { messages: 'messages' },
    },
    'packages/web/messages/en/orders.json': {
      title: 'Orders',
      statuses: { open: 'Open', closed: 'Closed' },
      kinds: { retail: 'Retail' },
      stale: 'Stale',
    },
    'packages/web/messages/mail/en.json': {
      welcome: { subject: 'Welcome', body: 'Hello {name}' },
      farewell: { subject: 'Goodbye' },
    },
    'packages/web/src/page.tsx': [
      "import { codeKey, enumKey } from '@jobber-space/i18n';",
      '',
      'declare const t: (key: string) => string;',
      'declare const status: string;',
      '',
      '// A key in a type and a property named like one are no use of it.',
      "export type Stale = 'orders.stale';",
      "export const counts = { 'orders.stale': 1 };",
      '',
      'export const page = (',
      '  <h1 title={t(`orders.statuses.${status}`)}>',
      "    {t('orders.title')} {enumKey('orders.kinds', 'retail')}",
      "    {t(codeKey('ERRORS.MATERIAL_CATEGORY.create'))}",
      '  </h1>',
      ');',
      '',
    ].join('\n'),
    'packages/web/src/mail.ts': "export const subject = 'welcome.subject';\n",
    // Built and generated code names keys too, and is no source.
    'packages/web/dist/page.js': "t('orders.stale'); t('farewell.subject');\n",
    'packages/web/.next/server/page.js': "t('orders.stale');\n",
    'packages/web/src/generated/values.ts': "t('orders.stale');\n",

    'packages/other/package.json': { name: '@example/other' },
    'packages/other/src/index.ts': "export const sent = 'errors.never-sent';\n",
  });

  return root;
}

test('the keys no source names, for every owner of the workspace', () => {
  const root = workspace();

  assert.deepEqual(unusedMessages({ root, workspace: true }), [
    {
      owner: '@example/contracts',
      key: 'errors.never-sent',
      file: 'packages/contracts/messages/en/errors.json',
    },
    { owner: '@example/web', key: 'orders.stale', file: 'packages/web/messages/en/orders.json' },
    { owner: '@example/web', key: 'welcome.body', file: 'packages/web/messages/mail/en.json' },
    { owner: '@example/web', key: 'farewell.subject', file: 'packages/web/messages/mail/en.json' },
  ]);
});

test("an owner's keys alone, without the workspace", () => {
  const root = workspace();

  assert.deepEqual(
    unusedMessages({ root: path.join(root, 'packages/contracts') }).map(({ key }) => key),
    ['errors.never-sent'],
  );
});

test('a package without texts of its own has none to check', () => {
  const root = workspace();

  write(root, {
    'packages/shell/package.json': { name: '@example/shell', i18n: { catalog: '.i18n' } },
  });

  assert.throws(
    () => unusedMessages({ root: path.join(root, 'packages/shell') }),
    /packages\/shell has no texts of its own/,
  );
});

test('i18n-messages --unused lists them under their files and fails', () => {
  const root = workspace();
  const command = fileURLToPath(new URL('../scripts/compile-messages.mjs', import.meta.url));
  const run = (folder: string) =>
    spawnSync(process.execPath, [command, '--unused', '--root', folder], { encoding: 'utf8' });

  const failed = run(path.join(root, 'packages/contracts'));

  assert.equal(failed.status, 1);
  assert.equal(
    failed.stderr,
    [
      'i18n-messages: 1 key(s) no source names',
      '@example/contracts: packages/contracts/messages/en/errors.json',
      '  errors.never-sent',
      '',
    ].join('\n'),
  );

  write(root, { 'packages/contracts/src/sent.ts': "export const sent = 'errors.never-sent';\n" });

  const passed = run(path.join(root, 'packages/contracts'));

  assert.equal(passed.status, 0);
  assert.equal(passed.stdout, 'i18n-messages: every key is named in a source\n');
});
