/*
 * What `i18n-messages` writes for each kind of owner (scripts/compiler.mjs): a Node app's
 * translator and the letters' as code its own `tsc` builds, the locales, a Next app's catalog; and
 * the settings that are gone, each with what stands for it.
 *
 * Run: pnpm --filter @jobber-space/i18n test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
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

import { languageName } from '../dist/index.js';
import { translatorFor } from '../dist/translator.js';
import { compileMessages, describeOwner } from '../scripts/compiler.mjs';

const PACKAGE = fileURLToPath(new URL('..', import.meta.url));
const TSC = path.join(PACKAGE, 'node_modules/.bin/tsc');
const folders: string[] = [];

after(() => {
  for (const folder of folders) {
    rmSync(folder, { recursive: true, force: true });
  }
});

/** A package in en and pt-BR (a code that is no name of JavaScript's), the engine installed. */
function makePackage(settings: Record<string, unknown>, files: Record<string, string> = {}) {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'i18n-generated-')));

  folders.push(root);

  const all = {
    'package.json': JSON.stringify({
      name: '@example/app',
      type: 'module',
      dependencies: { '@jobber-space/i18n': '*' },
      i18n: { locales: ['en', 'pt-BR'], ...settings },
    }),
    'messages/en/home.json': JSON.stringify({ title: 'Hello {name}' }),
    'messages/pt-BR/home.json': JSON.stringify({ title: 'Olá {name}' }),
    ...files,
  };

  for (const [file, content] of Object.entries(all)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), content);
  }

  mkdirSync(path.join(root, 'node_modules/@jobber-space'), { recursive: true });
  symlinkSync(PACKAGE, path.join(root, 'node_modules/@jobber-space/i18n'), 'dir');

  return root;
}

const has = (root: string, file: string) => existsSync(path.join(root, file));

const mail = {
  'messages/mail/en.json': JSON.stringify({ invitation: { subject: 'Come in' } }),
  'messages/mail/pt-BR.json': JSON.stringify({ invitation: { subject: 'Entre' } }),
};

test("a Node app's translators are code its own tsc builds and Node runs, keys checked", () => {
  const root = makePackage(
    { messages: 'messages', app: true },
    {
      ...mail,
      'src/main.ts': [
        "import { isLocale } from './generated/locales.ts';",
        "import { createMailTranslator } from './generated/mail-translator.ts';",
        "import { catalogs, createTranslator } from './generated/translator.ts';",
        '',
        "const locale = 'pt-BR';",
        '',
        'if (isLocale(locale)) {',
        "  console.log(createTranslator(locale)('home.title', { name: 'Ana' }));",
        "  console.log(createMailTranslator(locale)('invitation.subject'));",
        '  console.log(catalogs[locale].home.title);',
        '}',
        '',
        '// @ts-expect-error -- a key the texts lack.',
        "export const missing = () => createTranslator('en')('home.missing');",
        '// @ts-expect-error -- a locale the project lacks.',
        "export const other = () => createTranslator('fr');",
        '',
      ].join('\n'),
      'tsconfig.json': JSON.stringify({
        compilerOptions: {
          module: 'nodenext',
          target: 'es2024',
          strict: true,
          skipLibCheck: true,
          rootDir: 'src',
          outDir: 'dist',
          rewriteRelativeImportExtensions: true,
          types: ['node'],
          typeRoots: [path.join(PACKAGE, 'node_modules/@types')],
        },
        include: ['src'],
      }),
    },
  );

  compileMessages({ root });
  assert.equal(has(root, '.i18n'), false);

  const built = spawnSync(TSC, ['-p', root], { encoding: 'utf8' });

  assert.equal(built.status, 0, built.stdout);

  const ran = spawnSync(process.execPath, [path.join(root, 'dist/main.js')], { encoding: 'utf8' });

  assert.equal(ran.stdout, 'Olá Ana\nEntre\nOlá {name}\n', ran.stderr);
});

test('a package that is no app gets its locales and its keys, and no translator but the letters', () => {
  const root = makePackage({ messages: 'messages' }, mail);

  compileMessages({ root });

  assert.equal(has(root, 'src/generated/locales.ts'), true);
  assert.equal(has(root, 'src/generated/values.ts'), true);
  assert.equal(has(root, 'src/generated/mail-translator.ts'), true);
  assert.equal(has(root, 'src/generated/translator.ts'), false);
  assert.equal(describeOwner(root).catalog, undefined);
});

test("a Next app, known by its next.config, gets its catalog; its locales are i18n-next's", () => {
  const root = makePackage(
    { messages: 'messages' },
    { 'next.config.ts': 'export default {};\n', 'src/generated/locales.ts': '// Stale.\n' },
  );

  compileMessages({ root });

  assert.equal(has(root, '.i18n/keys.json'), true);
  assert.equal(has(root, 'src/generated/locales.ts'), false);
  assert.equal(has(root, 'src/generated/translator.ts'), false);

  const { catalog, locales } = describeOwner(root);

  assert.equal(catalog, path.join(root, '.i18n'));
  assert.deepEqual(locales, ['en', 'pt-BR']);
});

test('without texts, a package gets the locales alone', () => {
  const root = makePackage({});

  assert.equal(compileMessages({ root }), '@example/app: en, pt-BR');
  assert.match(
    readFileSync(path.join(root, 'src/generated/locales.ts'), 'utf8'),
    /locales = \['en', 'pt-BR'\] as const/,
  );
  assert.equal(has(root, 'src/generated/values.ts'), false);
});

test('a setting that is gone fails, saying what stands for it', () => {
  assert.throws(
    () => compileMessages({ root: makePackage({ messages: 'messages', catalog: '.i18n' }) }),
    /"catalog" of "i18n" in package\.json is gone: .*"app": true/,
  );
  assert.throws(
    () => compileMessages({ root: makePackage({ generateLocales: true }) }),
    /"generateLocales" of "i18n" in package\.json is gone/,
  );
});

test("a locale's translator is made once, for each zone", () => {
  const createTranslator = translatorFor({ en: { home: { title: 'Hello' } } });

  assert.equal(createTranslator('en'), createTranslator('en', {}));
  assert.notEqual(createTranslator('en'), createTranslator('en', { timeZone: 'Asia/Tokyo' }));
});

test("a language's name is small where the interface's language writes it so", () => {
  const format = { displayName: () => 'Limba' };

  assert.equal(languageName(format, 'ro', 'ro'), 'limba');
  assert.equal(languageName(format, 'ro', 'pt-BR'), 'limba');
  assert.equal(languageName(format, 'ro', 'en'), 'Limba');
});
