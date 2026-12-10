import {
  cacheControl,
  defineCookie,
  defineServer,
  duty,
  events,
  exchangeOf,
  rateLimit,
  timeout,
} from '@jobber-space/api/server';
import type {
  Cookie,
  CookieOptions,
  FormFile,
  FormPart,
  RateStore,
} from '@jobber-space/api/server';

import { expect, flows, health, loose } from './contract.ts';
import type { Same } from './contract.ts';
import { api } from './contract.ts';

// What the server makes of a contract, for TypeScript: type checks alone, nothing runs.

async function* progressEvents() {
  yield { event: 'progress' as const, data: { done: 1 } };
}

interface Caller {
  readonly id: string;
  readonly rate: number;
  readonly can: (what: string) => boolean;
}

type Access = 'person' | 'platform';

declare function authenticate(request: Request, access: Access): Promise<Caller>;

// A server's macros, each added after those it needs: what a route may ask of it.
const server = defineServer(api, { translate: (key) => key })
  // On by default: a route open to anyone says `auth: false`.
  .macro('auth', {
    default: 'person',
    derive: async (access: Access, { request }, { entry }) => {
      expect<string>(entry.address);

      return { caller: await authenticate(request, access) };
    },
  })
  // It reads the caller, so it needs `auth`.
  .macro('can', {
    needs: ['auth'],
    derive: (what: string, { caller }) => {
      expect<Caller>(caller);

      return { allowed: caller.can(what) };
    },
  })
  .macro('rateLimit', rateLimit())
  .macro('timeoutMs', timeout({ default: 30_000 }))
  .macro('cache', cacheControl());

server.routes(health);
// @ts-expect-error a contract the API wasn't joined from
server.routes(loose);

// @ts-expect-error a name the server has a macro of already
server.macro('auth', { derive: () => ({}) });

server.macro('quota', {
  // @ts-expect-error a macro not added before it can't be needed
  needs: ['billing'],
  derive: (_limit: number) => ({}),
});

export const flowRoutes = server
  .routes(flows)
  .get('/flows', ({ query, caller, fail, response }) => {
    expect<Same<typeof query, { page?: number | undefined }>>(true);

    if (!caller.can('flows.read')) {
      return fail(403, 'flows.list.forbidden');
    }

    return response(200, [{ id: 'f1', name: 'A', createdAt: '2026-01-01T00:00:00Z' }]);
  })
  .get(
    '/flows/search',
    // Open to anyone, cached, limited by the text it looks for.
    {
      auth: false,
      cache: 'public, max-age=60',
      rateLimit: [
        { limit: 60, windowMs: 60_000 },
        { limit: 10, windowMs: 60_000, key: ({ query }) => query.text.toLowerCase() },
      ],
    },
    (input) => {
      expect<string>(input.query.text);
      // Open to anyone: no caller, by type.
      expect<Same<keyof typeof input & 'caller', never>>(true);

      return input.response(200, []);
    },
  )
  .post(
    '/flows/:flow/publish',
    {
      can: 'flows.publish',
      timeoutMs: 120_000,
      // By the caller, at its own rate: `auth` is on by default.
      rateLimit: [
        { limit: ({ caller }) => caller.rate, windowMs: 60_000, key: ({ caller }) => caller.id },
      ],
    },
    ({ params, body, allowed, fail, response }) => {
      expect<Same<typeof params, { readonly flow: string }>>(true);
      expect<string | undefined>(body.note);
      expect<boolean>(allowed);

      if (body.note === '') {
        return fail(409, 'flows.closed', { values: { since: 'May' } });
      }

      return body.note ? response(202) : fail(403, 'flows.publish.forbidden');
    },
  )
  .delete('/flows/:flow', {}, ({ response }) => response(204))
  .get('/flows/:flow/progress', ({ response }) => response(200, progressEvents()))
  .get('/flows/:flow/recording', ({ response }) => response(200, new Blob(['RIFF'])))
  .post('/flows/import', ({ body, response }) => {
    expect<FormData>(body);

    return response(201, { id: 'f2', name: body.get('name') as string, createdAt: '' });
  })
  .post('/flows/import/stream', async ({ body, response }) => {
    expect<Same<typeof body, AsyncIterable<FormPart>>>(true);

    for await (const part of body) {
      if (part.kind === 'field') {
        expect<string>(part.value);
        // @ts-expect-error a field has no stream
        expect(part.stream);
        continue;
      }

      expect<Same<typeof part, FormFile>>(true);
    }

    return response(201, { id: 'f3', name: 'Streamed', createdAt: '' });
  });

server
  .routes(flows)
  // @ts-expect-error no such path in the contract
  .get('/flow', ({ response }) => response(200, []))
  // @ts-expect-error a status the operation doesn't answer
  .get('/flows', ({ response }) => response(201, []))
  // @ts-expect-error a body that isn't its schema's
  .post('/flows/:flow/publish', ({ response }) => response(200, { id: 1 }))
  // @ts-expect-error 204 has no body
  .delete('/flows/:flow', ({ response }) => response(204, {}))
  // @ts-expect-error a method the path doesn't have
  .put('/flows', ({ response }) => response(200, []))
  .post('/flows/:flow/publish', ({ fail }) =>
    // @ts-expect-error a code the operation doesn't declare for 409
    fail(409, 'flows.publish.forbidden'),
  )
  .get('/flows', ({ fail }) =>
    // @ts-expect-error a status the operation doesn't declare an error for
    fail(404, 'flows.not-found'),
  )
  .get('/flows/search', ({ params }) => {
    // @ts-expect-error GET /flows/search has no params
    expect(params.flow);

    return null as never;
  });

// What a route's options may say: the server's macros, each of its value.
server
  .routes(flows)
  .get(
    '/flows',
    // @ts-expect-error `can` needs `auth`, which this route turns off
    { auth: false, can: 'flows.read' },
    ({ response }) => response(200, []),
  )
  .get(
    '/flows',
    // @ts-expect-error a macro the server doesn't have
    { retries: 3 },
    ({ response }) => response(200, []),
  )
  .get(
    '/flows',
    // @ts-expect-error a value the macro doesn't take: a time limit is milliseconds
    { timeoutMs: '2m' },
    ({ response }) => response(200, []),
  )
  .get(
    '/flows/search',
    {
      auth: false,
      // @ts-expect-error no caller on a route open to anyone
      rateLimit: [{ limit: 10, windowMs: 60_000, key: ({ caller }) => caller.id }],
    },
    ({ response }) => response(200, []),
  )
  // @ts-expect-error no caller on a route open to anyone
  .get('/flows/search', { auth: false }, ({ caller, response }) => response(200, caller.id))
  .get(
    '/flows/search',
    {
      // @ts-expect-error a limit's key is a string, or none: an account's id, not the account
      rateLimit: [{ limit: 5, windowMs: 60_000, key: ({ caller }) => caller }],
    },
    ({ response }) => response(200, []),
  );

// Every hook knows the request; the operation where there is one; the answer's headers.
defineServer(api, {
  refusalOf: (error, request, entry) => {
    expect<Request>(request);
    expect<string | undefined>(entry?.address);
    expect<string>(exchangeOf(request).id);
    expect<string | undefined>(exchangeOf(request).ip);

    return error instanceof Error ? { status: 429, headers: { 'retry-after': '60' } } : null;
  },
  problem: (problem, request, entry, headers) => {
    expect<Headers>(headers);
    expect<Request>(request);
    expect<string | undefined>(entry?.address);

    return problem;
  },
  limits: { json: 1024, form: 1024 * 1024 },
});

defineServer(api, {
  // @ts-expect-error a module's server reports to its app: `.on('report')`
  report: () => {},
});

// A macro of the app's own, with each hook: a duty owed before the handler, done in its check.
const helped = defineServer(api).macro('access', {
  default: true,
  derive: (_on: boolean, { request }) => {
    const owed = duty(request, 'access');
    // Owed again once done: a check asked for after another passed.
    const loaded = duty(request, 'loaded');

    loaded.done();
    loaded.owe();
    // @ts-expect-error a duty is done by its holder, not judged by a callback
    duty(request, 'checks', () => true);

    return {
      access: {
        can: (_what: string) => {
          owed.done();

          return true;
        },
      },
    };
  },
  beforeHandle: (_on, { body, request }, { headers }) => {
    expect<unknown>(body);
    expect<Request>(request);
    headers.set('x-checked', 'yes');
  },
  around: async (_on, next, { entry }) => {
    expect<string>(entry.address);

    return next();
  },
});

export const helperRoutes = helped
  .routes(flows)
  .get('/flows/:flow/progress', ({ response, access }) => {
    expect<boolean>(access.can('flows.read'));

    return response(
      200,
      events((emit, signal) => {
        expect<AbortSignal>(signal);
        emit('progress', { done: 1 });
        emit('done', { id: 'f1', name: 'Onboarding', createdAt: '2026-12-09T10:00:00Z' });

        // @ts-expect-error data of another event
        emit('progress', { id: 'f1' });

        // @ts-expect-error no such event in the contract
        emit('note', 'half way');
      }),
    );
  })
  // Turned off at a route: nothing of it there.
  .get('/flows/:flow/recording', { access: false }, (input) => {
    expect<Same<keyof typeof input & 'access', never>>(true);

    return input.response(200, new Blob(['RIFF'], { type: 'audio/wav' }));
  });

// The 429 says what the app's page counts down to; its status and headers are the macro's.
rateLimit({
  refusal: ({ limit, retryAfter, availableAt }) => ({
    code: 'errors.slow-down',
    values: { limit, retryAfter },
    details: [{ availableAt: new Date(availableAt).toISOString() }],
  }),
});

// @ts-expect-error a refusal of a rate limit is a 429
rateLimit({ refusal: () => ({ status: 403 }) });

// Limits every route counts, read of what every route's input has.
rateLimit<{ caller?: Caller }>({
  every: [{ limit: 600, windowMs: 60_000, key: ({ caller }) => caller?.id }],
});

// A store gets the whole limit, so it can block a caller over it.
expect<RateStore>({
  hit: (_key, { limit, windowMs, blockMs = windowMs }) => ({ count: limit, resetAt: blockMs }),
});

// A cookie: its attributes said once; read of a request, set and cleared on headers.
const sessionCookie = defineCookie('session', {
  maxAge: 3600,
  prefix: 'host',
  secrets: ['the new key', 'the key before', null],
});

expect<Cookie>(sessionCookie);
expect<string>(sessionCookie.name);
expect<Promise<string | undefined>>(sessionCookie.read(new Request('http://api.example.com/')));
expect<Promise<void>>(sessionCookie.set(new Headers(), 's1'));
expect<CookieOptions>({ sameSite: 'strict', httpOnly: false });
sessionCookie.clear(new Headers());

// @ts-expect-error the first secret signs: a null can't be first
defineCookie('session', { secrets: [null, 'k1'] });

// @ts-expect-error a browser knows no such SameSite
defineCookie('session', { sameSite: 'loose' });

// @ts-expect-error a value is a string: the app writes what it keeps in it
void sessionCookie.set(new Headers(), { id: 's1' });
