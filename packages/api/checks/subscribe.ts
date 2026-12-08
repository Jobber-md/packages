import { defineClient, subscribe } from '@jobber-space/api/client';

import { expect } from './contract.ts';
import type { api } from './contract.ts';

// What a subscription makes of a contract, for TypeScript: type checks alone, nothing runs.

export function streams() {
  const http = defineClient<typeof api>()({ baseUrl: '/api' });

  const close = subscribe(http, '/flows/:flow/progress', {
    params: { flow: 'f1' },
    events: {
      progress: (data) => expect<number>(data.done),
      done: (data) => expect<string>(data.createdAt),
    },
    reopen: { firstMs: 1000 },
    onError: (error) => expect<unknown>(error),
  });

  expect<() => void>(close);

  // @ts-expect-error not a stream
  subscribe(http, '/flows', { events: {} });

  // @ts-expect-error a subscription sends no body
  subscribe(http, '/flows/:flow/progress', { params: { flow: 'f1' }, events: {}, body: {} });
}
