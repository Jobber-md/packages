/*
 * A value a message names and doesn't get (src/format.ts, `valuesFor`): icu-minify's development
 * build throws without the key, its production build writes "undefined". Outside production an
 * error naming the key; in production the message as written and one console.error per key.
 * And `t.template(key)`, the message as written for a client that fills it itself.
 *
 * Run: pnpm --filter @jobber-space/i18n test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';

import compile from 'icu-minify/compile';

import { pageTexts } from '../dist/page-translator.js';
import { register } from '../dist/registry.js';
import { translatorFor } from '../dist/translator.js';

const en = {
  home: {
    greeting: 'Hello {name}, you have {count, plural, one {# order} other {# orders}}',
    welcome: 'Welcome, {name} {surname}',
    terms: 'Read <b>the terms</b>',
  },
};

const t = translatorFor({ en })('en');
const environment = process.env['NODE_ENV'];

let errors: ReturnType<typeof mock.method>;

beforeEach(() => {
  errors = mock.method(console, 'error', () => {});
});

afterEach(() => {
  errors.mock.restore();
  process.env['NODE_ENV'] = environment;
});

/** Runs `body` as a production build does. */
function inProduction<T>(body: () => T): T {
  process.env['NODE_ENV'] = 'production';

  return body();
}

test('with every value, the text', () => {
  assert.equal(t.find('home.welcome', { name: 'Ana', surname: 'Pop' }), 'Welcome, Ana Pop');
});

test('outside production, a missing value is an error naming the key and the value', () => {
  process.env['NODE_ENV'] = 'development';

  assert.throws(
    () => t.find('home.welcome', { name: 'Ana' }),
    /i18n: "home\.welcome" lacks a value for surname\./,
  );
  assert.throws(
    () => t.find('home.welcome', { name: undefined, surname: 'Pop' }),
    /lacks a value for name\./,
  );
});

test('in production, a plain argument stays as written, and one console.error per key', () => {
  const text = inProduction(() => {
    t.find('home.welcome', { name: 'Ana' });

    return t.find('home.welcome', { name: 'Ana' });
  });

  assert.equal(text, 'Welcome, Ana {surname}');
  assert.equal(errors.mock.callCount(), 1);
  assert.match(
    String(errors.mock.calls[0]!.arguments[0]),
    /"home\.welcome" lacks a value for surname/,
  );
});

test('in production, a missing plural or tag gives the whole message as written', () => {
  assert.equal(
    inProduction(() => t.find('home.greeting', { name: 'Ana' })),
    en.home.greeting,
  );
  assert.equal(
    inProduction(() => t.find('home.terms')),
    en.home.terms,
  );
});

test('the page translator: the same, and the key where it has no text as written', () => {
  register('home.welcome', [compile(en.home.welcome)]);
  register('home.greeting', [compile(en.home.greeting)]);

  const texts = pageTexts(['en']);
  const page = texts.translator('en');

  process.env['NODE_ENV'] = 'development';
  assert.throws(
    () => page.find('home.welcome', { name: 'Ana' }),
    /"home\.welcome" lacks a value for surname/,
  );

  assert.equal(
    inProduction(() => page.find('home.welcome', { surname: 'Pop' })),
    'Welcome, {name} Pop',
  );
  assert.equal(
    inProduction(() => page.find('home.greeting', { name: 'Ana' })),
    'home.greeting',
  );
  assert.equal(
    inProduction(() => texts.textParts('en', 'home.greeting', { count: 2 })),
    'Hello {name}, you have 2 orders',
  );
});

test('t.template gives the message as written, or undefined without the key', () => {
  assert.equal(t.template('home.greeting'), en.home.greeting);
  assert.equal(t.template('home.missing'), undefined);
});
