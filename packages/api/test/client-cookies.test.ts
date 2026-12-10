import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract, defineContracts } from '@jobber-space/api';
import { defineApp, defineModule } from '@jobber-space/api/app';
import { defineClient, subscribe } from '@jobber-space/api/client';
import type { SetCookie } from '@jobber-space/api/client';
import { defineCookie, defineServer } from '@jobber-space/api/server';

import { fakeFetch } from './fixtures.ts';
import type { api } from './fixtures.ts';

/* A client's cookies on a server: a page's sent on, the API's handed back. Invented data. */

/** A response that sets each of its lines, as a server sends several apart. */
const setting = (...lines: string[]) =>
  new Response('[]', {
    status: 200,
    headers: [
      ['content-type', 'application/json'],
      ...lines.map((line): [string, string] => ['set-cookie', line]),
    ],
  });

test('cookies: the page’s cookies sent with every call, asked per call; a call’s own cookie wins', async () => {
  const { fetch, requests } = fakeFetch(setting(), setting(), setting(), setting());
  const jars = ['session=s1; theme=dark', '', undefined];
  const http = defineClient<typeof api>()({
    baseUrl: 'http://localhost:4000/api',
    fetch,
    headers: () => ({ cookie: 'from=headers', 'accept-language': 'ro' }),
    cookies: { get: async () => jars.shift() },
  });

  await http.get('/flows');
  await http.get('/flows');
  await http.get('/flows');

  assert.equal(requests[0]?.headers.get('cookie'), 'session=s1; theme=dark');
  assert.equal(requests[0]?.headers.get('accept-language'), 'ro');
  // None to send: what `headers()` gave stays.
  assert.equal(requests[1]?.headers.get('cookie'), 'from=headers');
  assert.equal(requests[2]?.headers.get('cookie'), 'from=headers');

  await http.get('/flows', { headers: { cookie: 'session=own' } });
  assert.equal(requests[3]?.headers.get('cookie'), 'session=own');
});

test('cookies: each cookie a response sets handed back in order, read as a browser reads it, before onResponse', async () => {
  const seen: (SetCookie | 'response')[] = [];
  const { fetch } = fakeFetch(
    setting(
      'session=ana%40example.com.1; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600',
      'theme="dark"; Domain=.Example.com; Path=/app; Expires=Wed, 09 Jun 2027 10:18:14 GMT; Priority=High; Partitioned',
      'old=; Max-Age=-1; SameSite=Loose; Path=app',
      'broken=%E0%A4%A; secure; httponly; samesite=STRICT; Max-Age=soon',
      'no value',
      '=nameless',
    ),
  );
  const http = defineClient<typeof api>()({
    baseUrl: 'http://localhost:4000/api',
    fetch,
    cookies: { set: (cookie) => void seen.push(cookie) },
    onResponse: () => void seen.push('response'),
  });

  assert.equal((await http.get('/flows')).ok, true);
  assert.deepEqual(seen, [
    {
      name: 'session',
      value: 'ana@example.com.1',
      path: '/',
      secure: true,
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 3600,
    },
    {
      name: 'theme',
      value: 'dark',
      domain: 'example.com',
      path: '/app',
      expires: new Date('2027-06-09T10:18:14Z'),
      priority: 'high',
      partitioned: true,
    },
    // A Max-Age below 0 is 0; what doesn't read is left out.
    { name: 'old', value: '', maxAge: 0 },
    // A value that isn't encoded stays as it came.
    { name: 'broken', value: '%E0%A4%A', secure: true, httpOnly: true, sameSite: 'strict' },
    'response',
  ]);
});

test('cookies: what set throws is the call’s; a refusal’s cookies are handed back too', async () => {
  const broken = new Error('Cookies can only be modified in a Server Action');
  const { fetch } = fakeFetch(setting('session=s1'));
  const loud = defineClient<typeof api>()({
    baseUrl: 'http://localhost:4000/api',
    fetch,
    cookies: {
      set: () => {
        throw broken;
      },
    },
  });

  await assert.rejects(loud.get('/flows'), broken);

  const seen: string[] = [];
  const refused = new Response(JSON.stringify({ status: 401, title: 'Unauthorized' }), {
    status: 401,
    headers: [
      ['content-type', 'application/problem+json'],
      ['set-cookie', 'session=; Path=/; Max-Age=0'],
    ],
  });
  const http = defineClient<typeof api>()({
    baseUrl: 'http://localhost:4000/api',
    fetch: fakeFetch(refused).fetch,
    cookies: { set: ({ name, maxAge }) => void seen.push(`${name} ${String(maxAge)}`) },
  });

  assert.equal((await http.get('/flows')).ok, false);
  assert.deepEqual(seen, ['session 0']);
});

test('cookies: a subscription sends the page’s cookies too', async () => {
  const { promise: sent, resolve: asked } = Promise.withResolvers<Headers>();
  const http = defineClient<typeof api>()({
    baseUrl: 'http://localhost:4000/api',
    fetch: async (_input, init) => {
      asked(new Headers(init?.headers));

      return new Response(null, { status: 204 });
    },
    cookies: { get: () => 'session=s1' },
  });
  const close = subscribe(http, '/flows/:flow/progress', { params: { flow: 'f1' }, events: {} });

  assert.equal((await sent).get('cookie'), 'session=s1');
  close();
});

test('cookies: a signed cookie of defineCookie, handed back and sent again, reads as it was set', async () => {
  const sessions = defineContract([
    { method: 'POST', path: '/sign-in', response: { 204: null } },
    { method: 'GET', path: '/me', response: { 200: z.string() } },
  ]);
  const both = defineContracts([sessions]);
  const session = defineCookie('session', {
    prefix: 'host',
    secrets: 'a secret of the tests, never a real one',
  });
  const server = defineServer(both);
  const app = defineApp().use(
    defineModule({
      name: 'sessions',
      server,
      routes: [
        server
          .routes(sessions)
          .post('/sign-in', async ({ responseHeaders, response }) => {
            await session.set(responseHeaders, 'ana@example.com; 1');

            return response(204);
          })
          .get('/me', async ({ request, response }) =>
            response(200, (await session.read(request)) ?? 'none'),
          ),
      ],
    }),
  );

  // The page's jar, as a framework keeps it: values decoded, encoded again as they are written.
  const jar = new Map<string, string>();
  const http = defineClient<typeof both>()({
    baseUrl: 'http://api.example.com',
    fetch: async (input, init) => app.fetch(new Request(input, init)),
    cookies: {
      get: () => [...jar].map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join('; '),
      set: ({ name, value }) => void jar.set(name, value),
    },
  });

  assert.equal((await http.post('/sign-in')).ok, true);
  assert.deepEqual([...jar.keys()], ['__Host-session']);
  assert.deepEqual(await http.get('/me'), { ok: true, status: 200, data: 'ana@example.com; 1' });
});
