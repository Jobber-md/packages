/*
 * The compiler (scripts/compiler.mjs) against a plural that lacks a case its locale has: icu-minify
 * would write it with `other` ("2 файлов"), so `i18n-messages` refuses it, naming the file, the key,
 * the cases and their numbers.
 *
 * Run: pnpm --filter @jobber-space/i18n test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { compileMessages } from '../scripts/compiler.mjs';

const PACKAGE = fileURLToPath(new URL('..', import.meta.url));
const folders: string[] = [];

after(() => {
  for (const folder of folders) {
    rmSync(folder, { recursive: true, force: true });
  }
});

/** A package in en, ru and ro with one text per locale, and this engine installed. */
function compile(texts: { en: string; ru: string; ro: string }): string[] {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'i18n-plural-')));

  folders.push(root);
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({
      name: '@example/ui',
      dependencies: { '@jobber-space/i18n': '*' },
      i18n: { locales: ['en', 'ru', 'ro'], messages: 'messages' },
    }),
  );

  for (const [locale, text] of Object.entries(texts)) {
    mkdirSync(path.join(root, 'messages', locale), { recursive: true });
    writeFileSync(
      path.join(root, 'messages', locale, 'home.json'),
      JSON.stringify({ files: text }),
    );
  }

  mkdirSync(path.join(root, 'node_modules/@jobber-space'), { recursive: true });
  symlinkSync(PACKAGE, path.join(root, 'node_modules/@jobber-space/i18n'), 'dir');

  try {
    compileMessages({ root });

    return [];
  } catch (error) {
    return (error as { problems?: string[] }).problems ?? [String(error)];
  }
}

const en = '{count, plural, one {# file} other {# files}}';
const ru = '{count, plural, one {# файл} few {# файла} many {# файлов} other {# файла}}';
const ro = '{count, plural, one {# fișier} few {# fișiere} other {# de fișiere}}';

test('every case of every locale passes', () => {
  assert.deepEqual(compile({ en, ru, ro }), []);
});

test('ru may leave many to other, as other has no whole numbers there', () => {
  const folded = '{count, plural, one {# файл} few {# файла} other {# файлов}}';

  assert.deepEqual(compile({ en, ru: folded, ro }), []);
});

test('ru may leave few to other just as well: one case alone, whichever', () => {
  const folded = '{count, plural, one {# файл} many {# файлов} other {# файла}}';

  assert.deepEqual(compile({ en, ru: folded, ro }), []);
});

test('ru with one and other alone fails, with the numbers: other stands for one case, not two', () => {
  const problems = compile({ en, ru: '{count, plural, one {# файл} other {# файлов}}', ro });

  assert.equal(problems.length, 1);
  assert.match(problems[0]!, /messages\/ru\/home\.json: home\.files: /);
  assert.match(
    problems[0]!,
    /\{count, plural\} lacks plural case few \(2, 3, …\), many \(0, 5, …\) of ru$/,
  );
});

test('ro without few fails: its other has whole numbers of its own', () => {
  const problems = compile({ en, ru, ro: '{count, plural, one {# fișier} other {# de fișiere}}' });

  assert.equal(problems.length, 1);
  assert.match(
    problems[0]!,
    /messages\/ro\/home\.json: home\.files: .*lacks plural case few \(0, 2, …\) of ro/,
  );
});

test('the default locale is checked too', () => {
  const problems = compile({ en: '{count, plural, other {# files}}', ru, ro });

  assert.equal(problems.length, 1);
  assert.match(
    problems[0]!,
    /messages\/en\/home\.json: home\.files: .*lacks plural case one \(1\) of en/,
  );
});

test('an exact case stands for a category only when it takes all of its numbers', () => {
  const exactEn = '{count, plural, =1 {a file} other {# files}}';
  const exactRu = '{count, plural, =1 {файл} few {# файла} other {# файлов}}';
  const problems = compile({ en: exactEn, ru: exactRu, ro });

  assert.equal(problems.length, 1);
  assert.match(
    problems[0]!,
    /ru\/home\.json: .*lacks plural case one \(21, 31, …\), many \(0, 5, …\) of ru/,
  );
});

test('an ordinal is checked against the ordinal categories', () => {
  const ordinal = (cases: string) => `{place, selectordinal, ${cases}}`;
  const problems = compile({
    en: ordinal('one {#st} other {#th}'),
    ru: ordinal('other {#-е}'),
    ro: ordinal('one {primul} other {al #-lea}'),
  });

  assert.equal(problems.length, 1);
  assert.match(
    problems[0]!,
    /en\/home\.json: .*\{place, selectordinal\} lacks plural case two \(2, 22, …\), few \(3, 23, …\) of en/,
  );
});
