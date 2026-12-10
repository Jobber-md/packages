import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defineContract } from '@jobber-space/api';
import { Api } from '@jobber-space/api/app';
import { defineCookie, middleware, Refusal } from '@jobber-space/api/server';

import { serve } from './fixtures.ts';

/* A cookie: its attributes said once, its value signed with secrets. Invented data. */

const withCookie = (cookie: string) =>
  new Request('http://api.example.com/', { headers: { cookie } });

/** The `Set-Cookie` lines a cookie wrote on fresh headers. */
const written = async (write: (headers: Headers) => void | Promise<void>) => {
  const headers = new Headers();

  await write(headers);

  return headers.getSetCookie();
};

/** The value a signed cookie wrote, as a browser sends it back. */
const sentBack = async (cookie: ReturnType<typeof defineCookie>, value: string) => {
  const [line = ''] = await written((headers) => cookie.set(headers, value));

  return line.slice(0, line.indexOf(';'));
};

test('defineCookie: safe attributes unless said otherwise, the same on a set and a clear', async () => {
  const session = defineCookie('session', { maxAge: 3600 });

  assert.deepEqual(await written((headers) => session.set(headers, 'ana@example.com; 1')), [
    'session=ana%40example.com%3B%201; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600',
  ]);
  assert.deepEqual(await written((headers) => session.clear(headers)), [
    'session=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0',
  ]);

  const theme = defineCookie('theme', {
    path: '/app',
    domain: 'example.com',
    httpOnly: false,
    secure: false,
    sameSite: 'strict',
  });

  assert.deepEqual(await written((headers) => theme.set(headers, 'dark')), [
    'theme=dark; Path=/app; Domain=example.com; SameSite=Strict',
  ]);
  assert.deepEqual(await written((headers) => theme.clear(headers)), [
    'theme=; Path=/app; Domain=example.com; SameSite=Strict; Max-Age=0',
  ]);
});

test('defineCookie: a prefix is part of its name, read and written', async () => {
  const session = defineCookie('session', { prefix: 'host' });
  const tracked = defineCookie('tracked', { prefix: 'secure', domain: 'example.com' });

  assert.equal(session.name, '__Host-session');
  assert.equal(tracked.name, '__Secure-tracked');
  assert.deepEqual(await written((headers) => session.set(headers, 's1')), [
    '__Host-session=s1; Path=/; Secure; HttpOnly; SameSite=Lax',
  ]);
  assert.equal(await session.read(withCookie('session=other; __Host-session=s1')), 's1');
});

test('defineCookie: read of the request, decoded; the first of a name sent twice; none when absent', async () => {
  const session = defineCookie('session');
  const request = withCookie('theme=dark;  session="ana%40example.com" ; session=older; broken');

  assert.equal(await session.read(request), 'ana@example.com');
  assert.equal(await defineCookie('theme').read(request), 'dark');
  assert.equal(await defineCookie('lang').read(request), undefined);
  assert.equal(await session.read(new Request('http://api.example.com/')), undefined);
  assert.equal(await session.read(withCookie('session=%E0%A4%A')), undefined);
});

test('defineCookie: one Set-Cookie of it on an answer, the last written; others kept', async () => {
  const session = defineCookie('session');
  const lines = await written(async (headers) => {
    headers.append('set-cookie', 'theme=dark; Path=/');
    headers.append('set-cookie', 'sessionless=1; Path=/');
    session.clear(headers);
    await session.set(headers, 's2');
  });

  assert.deepEqual(lines, [
    'theme=dark; Path=/',
    'sessionless=1; Path=/',
    'session=s2; Path=/; Secure; HttpOnly; SameSite=Lax',
  ]);
});

test('defineCookie: what a browser would refuse is thrown as it is defined', async () => {
  assert.throws(() => defineCookie('my session'), /is a token/);
  assert.throws(() => defineCookie('a', { maxAge: 1.5 }), /whole seconds/);
  assert.throws(() => defineCookie('a', { maxAge: -1 }), /whole seconds/);
  assert.throws(() => defineCookie('a', { path: 'app' }), /starts with \//);
  assert.throws(() => defineCookie('a', { path: '/; Domain=evil.example' }), /starts with \//);
  assert.throws(() => defineCookie('a', { domain: 'example.com; Path=/' }), /domain/);
  assert.throws(() => defineCookie('a', { sameSite: 'none', secure: false }), /sameSite/);
  assert.throws(() => defineCookie('a', { prefix: 'secure', secure: false }), /prefix/);
  assert.throws(() => defineCookie('a', { prefix: 'host', path: '/app' }), /__Host-/);
  assert.throws(() => defineCookie('a', { prefix: 'host', domain: 'example.com' }), /__Host-/);
  assert.throws(() => defineCookie('a', { secrets: '' }), /secrets/);
  // @ts-expect-error the first secret signs: a null can't be first
  assert.throws(() => defineCookie('a', { secrets: [null, 'k1'] }), /secrets/);

  await assert.rejects(defineCookie('a').set(new Headers(), 'x'.repeat(4096)), /over 4096 bytes/);
});

test('defineCookie: a signed value reads back; one changed, unsigned or of another cookie reads as none', async () => {
  const secrets = 'a secret of the tests, never a real one';
  const session = defineCookie('session', { secrets });
  const pair = await sentBack(session, 'ana@example.com.1');
  const [, signedValue = ''] = pair.split('=');

  assert.match(signedValue, /^ana%40example\.com\.1\.[A-Za-z0-9_-]{43}$/);
  assert.equal(await session.read(withCookie(pair)), 'ana@example.com.1');

  // Another value under the same signature.
  assert.equal(await session.read(withCookie(pair.replace('ana', 'ion'))), undefined);
  // The value alone.
  assert.equal(await session.read(withCookie('session=ana%40example.com.1')), undefined);
  // A signature of another key.
  const forged = await sentBack(defineCookie('session', { secrets: 'another key' }), 'ana');

  assert.equal(await session.read(withCookie(forged)), undefined);

  // Another cookie's value, signed by the same key, isn't this one's.
  const theme = defineCookie('theme', { secrets });
  const themePair = await sentBack(theme, 'ana@example.com.1');

  assert.equal(
    await session.read(withCookie(`session=${themePair.split('=')[1] ?? ''}`)),
    undefined,
  );
});

test('defineCookie: secrets rotated, the first signs and every one checks; a null lets the unsigned through', async () => {
  const before = defineCookie('session', { secrets: 'the key before' });
  const oldPair = await sentBack(before, 's1');
  const rotated = defineCookie('session', { secrets: ['the new key', 'the key before'] });

  assert.equal(await rotated.read(withCookie(oldPair)), 's1');

  const newPair = await sentBack(rotated, 's1');

  assert.notEqual(newPair, oldPair);
  assert.equal(await before.read(withCookie(newPair)), undefined);
  assert.equal(
    await defineCookie('session', { secrets: 'the new key' }).read(withCookie(newPair)),
    's1',
  );

  // While an app moves to signed cookies: an unsigned value passes, a signature that doesn't check doesn't.
  const moving = defineCookie('session', { secrets: ['the new key', null] });

  assert.equal(await moving.read(withCookie('session=s0')), 's0');
  assert.equal(await moving.read(withCookie(newPair)), 's1');
  assert.equal(await moving.read(withCookie(oldPair)), undefined);
  assert.match(await sentBack(moving, 's2'), /^session=s2\.[A-Za-z0-9_-]{43}$/);
});

test('defineCookie: set in a handler, read in a middleware, cleared with its refusal', async () => {
  const notes = defineContract([
    { method: 'POST', path: '/sign-in', response: { 204: null } },
    { method: 'GET', path: '/me', response: { 200: null, 401: 'errors.session-required' } },
  ]);
  const session = defineCookie('session', { secrets: 'a secret of the tests, never a real one' });
  const auth = middleware(async ({ request, responseHeaders }) => {
    const id = await session.read(request);

    if (id !== 's1') {
      session.clear(responseHeaders);

      throw new Refusal({ status: 401 });
    }

    return { id };
  });
  const module = new Api({ name: 'notes', contract: notes })
    // Written before `.use(auth)`, signing in asks for no session.
    .post('/sign-in', async ({ responseHeaders, response }) => {
      await session.set(responseHeaders, 's1');

      return response(204);
    })
    .use(auth)
    .get('/me', ({ id, response }) => {
      assert.equal(id, 's1');

      return response(200);
    });
  const { server: app } = serve([module]);

  const signedIn = await app.fetch(
    new Request('http://api.example.com/sign-in', { method: 'POST' }),
  );
  const [line = ''] = signedIn.headers.getSetCookie();
  const pair = line.slice(0, line.indexOf(';'));

  assert.equal(signedIn.status, 204);
  assert.equal(
    (await app.fetch(new Request('http://api.example.com/me', { headers: { cookie: pair } })))
      .status,
    200,
  );

  const refused = await app.fetch(
    new Request('http://api.example.com/me', { headers: { cookie: 'session=s1' } }),
  );

  assert.equal(refused.status, 401);
  assert.deepEqual(refused.headers.getSetCookie(), [
    'session=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0',
  ]);
});
