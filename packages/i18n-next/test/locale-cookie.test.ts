/*
 * localeCookie (src/localized-path.ts): the NEXT_LOCALE cookie a language switch writes in the
 * browser, kept a year by default so a language picked once outlives the browser's session.
 *
 * Run: pnpm --filter @jobber-space/i18n-next test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defaultLocaleCookieMaxAge } from '../dist/locale-names.js';
import { localeCookie } from '../dist/localized-path.js';

test('the cookie is kept a year by default', () => {
  assert.equal(defaultLocaleCookieMaxAge, 31_536_000);
  assert.equal(localeCookie('ro'), 'NEXT_LOCALE=ro;max-age=31536000;sameSite=lax;path=/;');
});

test("an app's own max-age is written as given", () => {
  assert.equal(localeCookie('ru', 3600), 'NEXT_LOCALE=ru;max-age=3600;sameSite=lax;path=/;');
});

test("'session' writes a cookie the browser drops when it closes", () => {
  assert.equal(localeCookie('en', 'session'), 'NEXT_LOCALE=en;sameSite=lax;path=/;');
});
