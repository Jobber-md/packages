/*
 * `localeProxy` (src/routing.ts) over Next's own request and response: the app's rule runs once the
 * address has its locale, and its answer stands instead of the page.
 *
 * Run: pnpm --filter @jobber-space/i18n-next test (part of `pnpm check`).
 */
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { after, test } from 'node:test';

import { NextRequest, NextResponse } from 'next/server.js';

const config = {
  locales: ['en', 'ro'],
  defaultLocale: 'en',
  localePrefix: 'always',
  localeCookieMaxAge: 60,
  localeParam: 'locale',
  timeZone: 'Europe/Bucharest',
};

// What Next's build does for an app: the config's alias, and Next's modules without an extension.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '@jobber-space/i18n-next/app-config') {
      const source = `export default ${JSON.stringify(config)};`;

      return { url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true };
    }

    if (specifier === 'next/server') {
      return next('next/server.js', context);
    }

    return next(specifier, context);
  },
});

after(() => hooks.deregister());

const { localeProxy } = await import('../dist/routing.js');

const request = (path: string, headers: Record<string, string> = {}) =>
  new NextRequest(`http://example.com${path}`, { headers });

test('an address without its locale redirects before the rule is asked', async () => {
  const response = await localeProxy(request('/orders?page=2', { 'accept-language': 'ro' }), () =>
    assert.fail('the rule ran'),
  );

  assert.equal(response.status, 307);
  assert.equal(response.headers.get('location'), 'http://example.com/ro/orders?page=2');
});

test("the rule has the page's locale and path, and an address in its language", async () => {
  const response = await localeProxy(request('/ro/orders'), ({ locale, path, url }) => {
    assert.deepEqual([locale, path], ['ro', '/orders']);

    return NextResponse.redirect(url('/sign-in?next=%2Forders'));
  });

  assert.equal(response.headers.get('location'), 'http://example.com/ro/sign-in?next=%2Forders');
});

test('no answer of the rule, and no rule, is the page with its locale', async () => {
  for (const response of [
    await localeProxy(request('/ro')),
    await localeProxy(request('/ro'), () => undefined),
    // A rule may wait for something: a session's store.
    await localeProxy(request('/ro'), async ({ path }) => {
      assert.equal(path, '/');
    }),
  ]) {
    assert.equal(response.headers.get('x-middleware-next'), '1');
    assert.equal(response.headers.get('x-middleware-request-x-locale'), 'ro');
  }
});

test("the page's language goes to the cookie, kept as long as the app says", async () => {
  const response = await localeProxy(request('/ro', { 'sec-fetch-dest': 'document' }));

  assert.match(response.headers.get('set-cookie') ?? '', /NEXT_LOCALE=ro;.*Max-Age=60/);
});
