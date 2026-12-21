import { createReadStream } from 'node:fs';

import { Api } from '@jobber-space/api/app';
import {
  cacheControl,
  defineCookie,
  duty,
  events,
  exchangeOf,
  middleware,
  rateLimiter,
  Refusal,
  timeout,
  wrap,
} from '@jobber-space/api/server';
import type {
  Cookie,
  CookieOptions,
  FormFile,
  FormPart,
  Middleware,
  MiddlewareInput,
  RateStore,
} from '@jobber-space/api/server';

import { expect, flows } from './contract.ts';
import type { Same } from './contract.ts';

// What a module's routes and their middleware get, for TypeScript: type checks alone, nothing runs.

async function* progressEvents() {
  yield { event: 'progress' as const, data: { done: 1 } };
}

interface Caller {
  readonly id: string;
  readonly rate: number;
  readonly can: (what: string) => boolean;
}

declare function authenticate(request: Request): Promise<Caller>;

// Every middleware knows the request, its operation and the answer's headers; what it returns, it adds.
const auth = middleware(async ({ request, entry, responseHeaders }) => {
  expect<string>(entry.address);
  expect<Headers>(responseHeaders);

  return { caller: await authenticate(request) };
});

expect<Middleware<object, { caller: Caller }>>(auth);

// One that reads the caller needs it: its parameter says so.
const can = (what: string) =>
  middleware(({ caller }: MiddlewareInput & { readonly caller: Caller }) => {
    if (!caller.can(what)) {
      throw new Refusal({ status: 403 });
    }

    return { allowed: true as const };
  });

// One that only refuses adds nothing.
const open = middleware(({ request }) => {
  if (request.headers.has('x-closed')) {
    throw new Refusal({ status: 503 });
  }
});

expect<Middleware>(open);

const rateLimit = rateLimiter();

export const flowsApi = new Api({ name: 'flows', contract: flows })
  .use(open)
  // Written before `auth`: open to anyone, so no caller, by type.
  .get(
    '/flows/search',
    cacheControl('public, max-age=60'),
    rateLimit([
      { limit: 60, windowMs: 60_000 },
      { limit: 10, windowMs: 60_000, key: ({ query }) => query.text.toLowerCase() },
    ]),
    (input) => {
      expect<string>(input.query.text);
      expect<Same<keyof typeof input & 'caller', never>>(true);

      return input.response(200, []);
    },
  )
  .use(auth)
  .get('/flows', ({ query, caller, request, responseHeaders, fail, response }) => {
    expect<Same<typeof query, { page?: number | undefined }>>(true);
    expect<Caller>(caller);
    expect<Request>(request);
    expect<Headers>(responseHeaders);

    if (!caller.can('flows.read')) {
      return fail(403, 'flows.list.forbidden');
    }

    return response(200, [{ id: 'f1', name: 'A', createdAt: '2026-01-01T00:00:00Z' }]);
  })
  .post(
    '/flows/:flow/publish',
    can('flows.publish'),
    timeout(120_000),
    // By the caller, at its own rate, and by what it sends: the route's checked parts.
    rateLimit([
      { limit: ({ caller }) => caller.rate, windowMs: 60_000, key: ({ caller }) => caller.id },
      {
        limit: 5,
        windowMs: 60_000,
        key: ({ body, params }) => `${params.flow}:${body.note ?? ''}`,
      },
    ]),
    ({ params, body, caller, allowed, fail, response }) => {
      expect<Same<typeof params, { readonly flow: string }>>(true);
      expect<string | undefined>(body.note);
      expect<Caller>(caller);
      expect<true>(allowed);

      if (body.note === '') {
        return fail(409, 'flows.closed', { values: { since: 'May' } });
      }

      return body.note ? response(202) : fail(403, 'flows.publish.forbidden');
    },
  )
  // A route's own middleware reads its checked parts: params by their schema.
  .delete(
    '/flows/:flow',
    middleware(({ params }: MiddlewareInput & { readonly params: { readonly flow: string } }) => ({
      flow: params.flow,
    })),
    ({ flow, response }) => {
      expect<string>(flow);

      return response(204);
    },
  )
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

// What a handler may answer: its operation's statuses, each with its body.
new Api({ name: 'flows', contract: flows })
  // @ts-expect-error a status the operation doesn't answer
  .get('/flows', ({ response }) => response(201, []))
  // @ts-expect-error a body that isn't its schema's
  .post('/flows/:flow/publish', ({ response }) => response(200, { id: 1 }))
  // @ts-expect-error 204 has no body
  .delete('/flows/:flow', ({ response }) => response(204, {}))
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

// What a route's own middleware may be: what its input has, values of the right type.
new Api({ name: 'flows', contract: flows })
  .get(
    '/flows/search',
    // @ts-expect-error no caller on a route before `auth`
    rateLimit([{ limit: 10, windowMs: 60_000, key: ({ caller }) => caller.id }]),
    ({ response }) => response(200, []),
  )
  .get(
    '/flows/search',
    // @ts-expect-error `can` needs a caller, which nothing before it added
    can('flows.read'),
    ({ response }) => response(200, []),
  )
  .get(
    '/flows',
    // @ts-expect-error a time limit is milliseconds
    timeout('2m'),
    ({ response }) => response(200, []),
  )
  .use(auth)
  .get(
    '/flows/search',
    // @ts-expect-error a limit's key is a string, or none: an account's id, not the account
    rateLimit([{ limit: 5, windowMs: 60_000, key: ({ caller }) => caller }]),
    ({ response }) => response(200, []),
  )
  .post(
    '/flows/:flow/publish',
    // @ts-expect-error the body has no email: the key reads what the operation takes
    rateLimit([{ limit: 5, windowMs: 60_000, key: ({ body }) => body.email }]),
    ({ response }) => response(202),
  );

// A wrap answers by `next`, or by itself: a response either way.
export const timing = wrap(async ({ responseHeaders }, next) => {
  const began = performance.now();
  const response = await next();

  responseHeaders.set('server-timing', `app;dur=${String(performance.now() - began)}`);

  return response;
});

// @ts-expect-error a wrap answers a response, not a value of its own
wrap(async (_input, next) => (await next()).status);

// Every hook knows the request; the operation where there is one; the answer's headers.
export const hooked = new Api({
  name: 'flows',
  contract: flows,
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

export const reporting = new Api({
  name: 'flows',
  contract: flows,
  // @ts-expect-error a module reports to its app: `.on('report')`
  report: () => {},
});

// A middleware of the app's own: a duty owed before the handler, done in its check.
const access = middleware(({ request }) => {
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
});

// A file of the disk is an answer as it is; its pieces are bytes.
new Api({ name: 'flows', contract: flows })
  .get('/flows/:flow/recording', ({ response }) => response(200, createReadStream('a.wav')))
  .get('/flows/:flow/recording', ({ response }) =>
    // @ts-expect-error pieces of no bytes
    response(200, numbers()),
  );

async function* numbers() {
  yield 1;
}

export const helperApi = new Api({ name: 'flows', contract: flows })
  .get('/flows/:flow/recording', (input) => {
    // Written before `access`: nothing of it here.
    expect<Same<keyof typeof input & 'access', never>>(true);

    return input.response(200, new Blob(['RIFF'], { type: 'audio/wav' }));
  })
  .use(access)
  .get('/flows/:flow/progress', ({ response, access: { can: may } }) => {
    expect<boolean>(may('flows.read'));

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
  });

// The 429 says what the app's page counts down to; its status and headers are the limiter's.
rateLimiter({
  refusal: ({ limit, retryAfter, availableAt }) => ({
    code: 'errors.slow-down',
    values: { limit, retryAfter },
    details: [{ availableAt: new Date(availableAt).toISOString() }],
  }),
});

// @ts-expect-error a refusal of a rate limit is a 429
rateLimiter({ refusal: () => ({ status: 403 }) });

// Limits of one name count together, wherever they run: a caller's whole rate, after `auth`.
new Api({ name: 'flows', contract: flows }).use(auth).use(
  rateLimit([
    {
      name: 'caller',
      limit: ({ caller }) => caller.rate,
      windowMs: 60_000,
      key: ({ caller }) => caller.id,
    },
  ]),
);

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
