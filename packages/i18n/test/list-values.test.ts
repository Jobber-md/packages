/*
 * Values icu-minify writes with `String(value)` (src/format.ts, `valuesOf`): a list is written in
 * the message's locale with Intl.ListFormat, a boolean in a plain argument is an error in every
 * build (a select takes it), a bigint is its digits. And the types the compiler writes for them.
 *
 * Run: pnpm --filter @jobber-space/i18n test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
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

import { translatorFor } from '../dist/translator.js';
import { compileMessages } from '../scripts/compiler.mjs';

const catalog = (missing: string, active: string) => ({
  setup: {
    missing,
    active,
    plain: 'Active: {active}',
    size: 'Size: {bytes}',
  },
});

const createTranslator = translatorFor({
  en: catalog(
    'Languages not set up: {languages}',
    '{active, select, true {Active} other {Inactive}}',
  ),
  ru: catalog(
    'Не настроены языки: {languages}',
    '{active, select, true {Активен} other {Неактивен}}',
  ),
  ro: catalog('Limbi nesetate: {languages}', '{active, select, true {Activ} other {Inactiv}}'),
});

test('a list is written in the locale of the message', () => {
  const languages = ['ru', 'en', 'ro'] as const;

  assert.equal(
    createTranslator('en').find('setup.missing', { languages }),
    'Languages not set up: ru, en, and ro',
  );
  assert.equal(
    createTranslator('ru').find('setup.missing', { languages }),
    'Не настроены языки: ru, en и ro',
  );
  assert.equal(
    createTranslator('ro').find('setup.missing', { languages }),
    'Limbi nesetate: ru, en și ro',
  );
  assert.equal(
    createTranslator('en').find('setup.missing', { languages: ['ru'] }),
    'Languages not set up: ru',
  );
});

test('a boolean in a select is its case; in a plain argument, an error naming it', () => {
  const t = createTranslator('ro');

  assert.equal(t.find('setup.active', { active: true }), 'Activ');
  assert.equal(t.find('setup.active', { active: false }), 'Inactiv');
  assert.throws(
    () => t.find('setup.plain', { active: true }),
    /\{active\} is a boolean.*\{active, select, true \{…\} other \{…\}\}/,
  );
});

test('a bigint is its digits, as icu-minify writes it', () => {
  assert.equal(createTranslator('en').find('setup.size', { bytes: 10n }), 'Size: 10');
});

const folders: string[] = [];

after(() => {
  for (const folder of folders) {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('the types: a plain argument takes a list, a select with a true case a boolean', () => {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'i18n-list-')));

  folders.push(root);
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({
      name: '@example/ui',
      dependencies: { '@jobber-space/i18n': '*' },
      i18n: { locales: ['en'], messages: 'messages' },
    }),
  );
  mkdirSync(path.join(root, 'messages/en'), { recursive: true });
  writeFileSync(
    path.join(root, 'messages/en/setup.json'),
    JSON.stringify(
      catalog('Not set up: {languages}', '{active, select, true {On} other {Off}}').setup,
    ),
  );
  mkdirSync(path.join(root, 'node_modules/@jobber-space'), { recursive: true });
  symlinkSync(
    fileURLToPath(new URL('..', import.meta.url)),
    path.join(root, 'node_modules/@jobber-space/i18n'),
    'dir',
  );

  compileMessages({ root });

  const values = readFileSync(path.join(root, 'src/generated/values.ts'), 'utf8');

  assert.match(
    values,
    /'setup\.missing': \{ languages: string \| number \| readonly string\[\] \};/,
  );
  assert.match(values, /'setup\.active': \{ active: 'true' \| boolean \| \(string & \{\}\) \};/);
});
