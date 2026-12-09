import { defineClient, subscribe } from '@jobber-space/api/client';
import type { Client, StreamPathOf, SubscribeInputOf } from '@jobber-space/api/client';

import { expect } from './contract.ts';
import type { Same } from './contract.ts';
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

// An app's own function that opens a stream of its API names the paths and the input by the API
// alone, and calls `subscribe` as it is, with no cast.
export function openWhenEnabled<Path extends StreamPathOf<typeof api>>(
  http: Client<typeof api, never, false>,
  path: Path,
  input: SubscribeInputOf<typeof api, Path> & { readonly enabled: boolean },
): () => void {
  return input.enabled ? subscribe(http, path, input) : () => {};
}

export function namedStreams() {
  expect<Same<StreamPathOf<typeof api>, '/flows/:flow/progress'>>(true);

  const http = defineClient<typeof api>()({ baseUrl: '/api' });

  openWhenEnabled(http, '/flows/:flow/progress', {
    enabled: true,
    params: { flow: 'f1' },
    events: { done: (data) => expect<string>(data.id) },
  });

  // @ts-expect-error not a stream
  openWhenEnabled(http, '/flows', { enabled: true, events: {} });
}
