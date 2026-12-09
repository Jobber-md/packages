import { defineContracts } from '@jobber-space/api';
import {
  cacheControl,
  defineContext,
  duty,
  events,
  exchangeOf,
  rateLimit,
  rateLimiter,
  timeout,
} from '@jobber-space/api/server';
import type { FormFile, FormPart, Macro, RateStore } from '@jobber-space/api/server';

import { expect, flows, health, loose } from './contract.ts';
import type { Same } from './contract.ts';
import { api } from './contract.ts';

// What the server makes of a contract, for TypeScript: type checks alone, nothing runs.

async function* progressEvents() {
  yield { event: 'progress' as const, data: { done: 1 } };
}

interface Access {
  readonly can: (what: string) => boolean;
}

const app = defineContext(api, {
  context: (request, entry): Access => {
    expect<Request>(request);
    // What the API's meta schema made of it: `roles` has its default.
    expect<Same<typeof entry.meta, { public?: true | undefined; roles: string[] }>>(true);

    return { can: () => true };
  },
  translate: (key) => key,
});

app.routes(health);
// @ts-expect-error a contract the API wasn't joined from
app.routes(loose);

// Without a meta schema, meta is whatever the operations say.
defineContext(defineContracts([loose]), {
  context: (_request, entry) => {
    expect<Same<typeof entry.meta, Readonly<Record<string, unknown>>>>(true);

    return {};
  },
});

export const flowRoutes = app
  .routes(flows)
  .get('/flows', ({ query, can, fail, response }) => {
    expect<Same<typeof query, { page?: number | undefined }>>(true);

    if (!can('flows.read')) {
      return fail(403, 'flows.list.forbidden');
    }

    return response(200, [{ id: 'f1', name: 'A', createdAt: '2026-01-01T00:00:00Z' }]);
  })
  .get('/flows/search', ({ query, response }) => {
    expect<string>(query.text);

    return response(200, []);
  })
  .post('/flows/:flow/publish', ({ params, body, fail, response }) => {
    expect<Same<typeof params, { readonly flow: string }>>(true);
    expect<string | undefined>(body.note);

    if (body.note === '') {
      return fail(409, 'flows.closed', { values: { since: 'May' } });
    }

    return body.note ? response(202) : fail(403, 'flows.publish.forbidden');
  })
  .delete('/flows/:flow', ({ response }) => response(204))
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

app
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

// Every hook knows the request; the operation where there is one; the answer's headers.
const hooked = defineContext(api, {
  context: () => ({}),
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

defineContext(api, {
  context: () => ({}),
  // @ts-expect-error a module's server reports to its app: `.on('report')`
  report: () => {},
});

// @ts-expect-error a context's routes are served by a module of its app, not by a server of its own
hooked.server([]);

// A stream from a callback: its events are the contract's, read from where it is answered.
const helped = defineContext(api, {
  context: (request) => {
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
  .get('/flows/:flow/recording', async ({ request, response }) => {
    await rateLimiter().count(request, { key: 'recordings', ip: { limit: 10, ttlMs: 60_000 } });

    return response(200, new Blob(['RIFF'], { type: 'audio/wav' }));
  });

// Macros by the keys of the app's meta, each with the value its key takes.
const roles: Macro<string[]> = async (given, { entry, next }) => {
  expect<string[]>(given);
  expect<string>(entry.address);

  return next();
};

defineContext(api, { context: () => ({}), macros: { roles } });

defineContext(api, {
  context: () => ({}),
  // @ts-expect-error a key the app's meta doesn't have
  macros: { rols: roles },
});

defineContext(api, {
  context: () => ({}),
  // @ts-expect-error a macro of a value its key doesn't take: `roles` are strings, not a time
  macros: { roles: timeout() },
});

// A rule's name is a value the macro takes; an operation's meta names one.
const signIn = rateLimit(rateLimiter(), { 'sign-in': { ip: { limit: 5, ttlMs: 60_000 } } });

expect<Macro<'sign-in'>>(signIn);

// A rule counts by a value read of the request: its JSON body as read, unchecked.
rateLimit(rateLimiter(), {
  'sign-in': {
    ip: { limit: 20, ttlMs: 60_000 },
    by: {
      limit: 5,
      ttlMs: 900_000,
      blockMs: 900_000,
      value: async ({ body, request }) => {
        expect<unknown>(await body());

        return request.headers.get('x-email') ?? undefined;
      },
    },
  },
});

rateLimit(rateLimiter(), {
  // @ts-expect-error a value is a string, or none: an account's id, not the account
  'sign-in': { by: { limit: 5, ttlMs: 60_000, value: () => ({ id: 'a1' }) } },
});

// The 429 says what the app's page counts down to; its status, code and headers are the limiter's.
rateLimiter({
  refusal: ({ limit, retryAfter, availableAt }) => ({
    values: { limit, retryAfter },
    details: [{ availableAt: new Date(availableAt).toISOString() }],
  }),
});

// @ts-expect-error a refusal of a rate limit is a 429
rateLimiter({ refusal: () => ({ status: 403 }) });

// @ts-expect-error its code is the rule's: `code` in `count` or in a `rateLimit` rule
rateLimiter({ refusal: () => ({ code: 'errors.slow-down' }) });

// A store gets the whole limit, so it can block a caller over it.
expect<RateStore>({
  hit: (_key, { limit, ttlMs, blockMs = ttlMs }) => ({ count: limit, resetAt: blockMs }),
});
expect<Macro<string>>(cacheControl());
