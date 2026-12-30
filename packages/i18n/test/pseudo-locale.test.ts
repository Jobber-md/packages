/*
 * The pseudo-locale (scripts/pseudo-locale.mjs, `compileMessages({ pseudoLocale: true })`): an
 * app's catalog in one more locale after the project's, the default one's texts accented,
 * lengthened and in brackets, with their ICU kept, for the server's catalogs and the browser's
 * texts alike. Its plurals are the default locale's language's.
 *
 * Run: pnpm --filter @jobber-space/i18n test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import {
  existsSync,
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
import { compileMessages, describeOwner } from '../scripts/compiler.mjs';
import { pseudoText } from '../scripts/pseudo-locale.mjs';

const folders: string[] = [];

after(() => {
  for (const folder of folders) {
    rmSync(folder, { recursive: true, force: true });
  }
});

const texts = {
  en: {
    greeting: 'Hello {name}',
    files: '{count, plural, one {# file} other {# files}}',
    terms: 'Read <b>the terms</b>',
  },
  ru: {
    greeting: 'Привет, {name}',
    files: '{count, plural, one {# файл} few {# файла} many {# файлов} other {# файла}}',
    terms: 'Прочтите <b>условия</b>',
  },
};

/** An app in `locales`, the default one first, with this engine installed. */
function app(locales: ('en' | 'ru')[]): string {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'i18n-pseudo-')));

  folders.push(root);
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({
      name: '@example/app',
      dependencies: { '@jobber-space/i18n': '*' },
      i18n: { locales, messages: 'messages' },
    }),
  );

  writeFileSync(path.join(root, 'next.config.ts'), 'export default {};\n');

  for (const locale of locales) {
    mkdirSync(path.join(root, 'messages', locale), { recursive: true });
    writeFileSync(path.join(root, 'messages', locale, 'home.json'), JSON.stringify(texts[locale]));
  }

  mkdirSync(path.join(root, 'node_modules/@jobber-space'), { recursive: true });
  symlinkSync(
    fileURLToPath(new URL('..', import.meta.url)),
    path.join(root, 'node_modules/@jobber-space/i18n'),
    'dir',
  );

  return root;
}

const read = (root: string, file: string) => readFileSync(path.join(root, '.i18n', file), 'utf8');

const catalogsOf = (root: string) =>
  Object.fromEntries(
    ['en', 'ru', 'en-XA', 'ru-XA']
      .filter((locale) => existsSync(path.join(root, '.i18n/catalogs', `${locale}.json`)))
      .map((locale) => [locale, JSON.parse(read(root, `catalogs/${locale}.json`))]),
  );

// The keys are the test's own catalog's: the engine's `MessageValues` is empty here.
type Translate = (key: string, values?: object) => string;

test('a text keeps its arguments, its plural cases and its tags, its words accented and longer', () => {
  assert.equal(pseudoText('Hello {name}'), '[Ĥééļļöö {name}]');
  // formatjs's printer puts an exact case after the others: the same plural.
  assert.equal(
    pseudoText('{count, plural, =0 {none} one {# file} other {# files}}'),
    '[{count,plural,one{# ƒîîļéé} other{# ƒîîļééš} =0{ñööñéé}}]',
  );
  assert.equal(pseudoText('Read <b>the terms</b>'), '[Ŕééååð <b>ţĥéé ţééŕɱš</b>]');
  assert.equal(pseudoText("It''s {at, number, ::percent}"), "[ÎÎţ''š {at, number, ::percent}]");
});

test("an app's catalog in the pseudo-locale after the project's, for the server and the browser", () => {
  const root = app(['en', 'ru']);

  assert.equal(
    compileMessages({ root, pseudoLocale: true }),
    '@example/app: 3 MessageValues, and en-XA',
  );
  assert.equal(describeOwner(root).pseudoLocale, 'en-XA');
  assert.match(read(root, 'catalogs/index.mjs'), /'en-XA': catalog2,/);
  assert.match(read(root, 'keys/home/greeting.js'), /^\/\/ home\.greeting: en, ru, en-XA\n/);
  assert.equal(
    JSON.parse(read(root, 'keys/home/greeting.js').split('export default ')[1]!.slice(0, -2))
      .length,
    3,
  );

  const t = translatorFor(catalogsOf(root))('en-XA') as Translate;

  assert.equal(t('home.greeting', { name: 'Ana' }), '[Ĥééļļöö Ana]');
  assert.equal(t('home.files', { count: 2 }), '[2 ƒîîļééš]');
});

test("its plurals are the default locale's language's", () => {
  const root = app(['ru', 'en']);

  compileMessages({ root, pseudoLocale: true });

  const t = translatorFor(catalogsOf(root))('ru-XA') as Translate;

  assert.equal(t('home.files', { count: 3 }), '[3 фаайлаа]');
  assert.equal(t('home.files', { count: 5 }), '[5 фаайлоов]');
});

test('compiled without it, the pseudo-locale is gone', () => {
  const root = app(['en', 'ru']);

  compileMessages({ root, pseudoLocale: true });
  compileMessages({ root });

  assert.deepEqual(Object.keys(catalogsOf(root)), ['en', 'ru']);
  assert.doesNotMatch(read(root, 'catalogs/index.mjs'), /en-XA/);
  assert.match(read(root, 'keys/home/greeting.js'), /^\/\/ home\.greeting: en, ru\n/);
});
