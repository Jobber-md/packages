import assert from 'node:assert/strict';
import { test } from 'node:test';

import { pathWithoutLocale } from '../dist/localized-path.js';

test("a page's path without its locale, which only a whole segment is", () => {
  assert.equal(pathWithoutLocale('/ru/orders/1', 'ru'), '/orders/1');
  assert.equal(pathWithoutLocale('/ru', 'ru'), '/');
  assert.equal(pathWithoutLocale('/rules', 'ru'), '/rules');
  // The default locale's address with `localePrefix: 'as-needed'` has no prefix.
  assert.equal(pathWithoutLocale('/orders', 'en'), '/orders');
});
