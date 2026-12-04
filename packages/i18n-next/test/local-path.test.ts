/*
 * checkLocalPath (src/localized-path.ts): the paths a sign-in's `?next=` may send someone to once
 * they are in, and those it refuses. A refused path is one a browser would read as another
 * host, one of Next's own, one of the app's `except`, or one that carries a locale or a template.
 *
 * Run: pnpm --filter @jobber-space/i18n-next test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkLocalPath, localizedPath } from '../dist/localized-path.js';

const locales = ['ro', 'ru', 'en'];

const kept: [why: string, value: string, path: string][] = [
  ['the root', '/', '/'],
  ['a page', '/orders', '/orders'],
  ['a page with its query and fragment', '/orders/a1?tab=items#top', '/orders/a1?tab=items#top'],
  ['dot segments resolved', '/orders/../settings', '/settings'],
  ['a path that only starts like a reserved one', '/apiary', '/apiary'],
  ['a path that only starts like a locale', '/robots', '/robots'],
  ['non-ASCII, encoded as a browser would', '/căutare', '/c%C4%83utare'],
  ['an encoded slash stays in its segment', '/a%2F%2Fevil.com', '/a%2F%2Fevil.com'],
];

const refused: [why: string, value: unknown][] = [
  ['not a string', 42],
  ['empty', ''],
  ['relative', 'orders'],
  ['another site', 'https://evil.com'],
  ['a protocol-relative address', '//evil.com'],
  ['a backslash a browser reads as a slash', '/\\evil.com'],
  ['a tab a browser drops', '/\t/evil.com'],
  ['a newline a browser drops', '/\n/evil.com'],
  ['dot segments that end at another host', '/.//evil.com'],
  ['an encoded leading slash', '/%2F%2Fevil.com'],
  ['an encoded backslash', '/%5Cevil.com'],
  ["Next's API", '/api/session'],
  ["Next's API, alone", '/api'],
  ["Next's API, encoded", '/%61pi/session'],
  ["Next's API, through dot segments", '/orders/../api'],
  ["Next's assets", '/_next/static/x.js'],
  ['a locale', '/ro/orders'],
  ['a locale alone', '/en'],
  ['a locale in capitals', '/RU/orders'],
  ['a template', '/orders/[orderId]'],
  ['a template, encoded', '/orders/%5BorderId%5D'],
  ['a bracket in the query', '/orders?ids[]=1'],
  ['a malformed escape', '/%E0%A4%A'],
];

for (const [why, value, path] of kept) {
  test(`kept: ${why}`, () => {
    assert.equal(checkLocalPath(value, locales), path);
  });
}

for (const [why, value] of refused) {
  test(`refused: ${why}`, () => {
    assert.equal(checkLocalPath(value, locales), undefined);
  });
}

test('`except` refuses a path and all below it, or what a RegExp finds', () => {
  const except = ['/admin', /^\/billing\/[^/]+\/pay$/g];

  assert.equal(checkLocalPath('/admin', locales, { except }), undefined);
  assert.equal(checkLocalPath('/admin/users', locales, { except }), undefined);
  assert.equal(checkLocalPath('/administration', locales, { except }), '/administration');
  assert.equal(checkLocalPath('/billing/b1/pay', locales, { except }), undefined);
  // A RegExp with `g` keeps no state from one call to the next.
  assert.equal(checkLocalPath('/billing/b2/pay', locales, { except }), undefined);
  assert.equal(checkLocalPath('/billing/b1', locales, { except }), '/billing/b1');
});

test('a checked path goes to its page in a locale', () => {
  const path = checkLocalPath('/orders/a1?tab=items', locales);

  assert.ok(path);
  assert.equal(localizedPath({ href: path, locale: 'ru' }), '/ru/orders/a1?tab=items');
  assert.equal(localizedPath({ href: checkLocalPath('/', locales) ?? '', locale: 'en' }), '/en');
});

test("with `as-needed`, the default locale's address has no prefix", () => {
  const prefixing = { localePrefix: 'as-needed', defaultLocale: 'ro' } as const;

  assert.equal(localizedPath({ href: '/orders', locale: 'ro' }, prefixing), '/orders');
  assert.equal(localizedPath({ href: '/', locale: 'ro' }, prefixing), '/');
  assert.equal(localizedPath({ href: '/orders', locale: 'ru' }, prefixing), '/ru/orders');
  assert.equal(
    localizedPath(
      {
        href: { pathname: '/orders/[orderId]', params: { orderId: 'a1' }, query: { tab: 'x' } },
        locale: 'ro',
      },
      prefixing,
    ),
    '/orders/a1?tab=x',
  );
  assert.equal(
    localizedPath({ href: 'https://example.com/x', locale: 'ru' }, prefixing),
    'https://example.com/x',
  );
});
