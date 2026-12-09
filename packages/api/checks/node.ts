import type * as z from 'zod';

import { defineApp } from '@jobber-space/api/app';
import { requestListener, serve } from '@jobber-space/api/node';
import type { NodeServer, Served } from '@jobber-space/api/node';

import { expect } from './contract.ts';
import type { meta } from './contract.ts';

// What `/node` takes and gives, for TypeScript: type checks alone, nothing runs.

const app = defineApp<z.output<typeof meta>>();

// An app of `/app` is served as it is, whatever its meta.
expect<Served>(app);
expect<Promise<NodeServer>>(serve(app, { port: 0, trustProxy: ['private', '203.0.113.0/24'] }));
void serve(app, { trustProxy: (address) => address.startsWith('10.'), signals: ['SIGTERM'] });
void serve(app, { signals: false });

// Anything that answers a `Request` is served too: a handler of the app's own, which may drain.
void serve({ fetch: async () => new Response(), drain: async () => {}, stop: async () => {} });
void serve({ fetch: async (request, { ip }) => new Response(`${request.url} ${ip ?? ''}`) });

// @ts-expect-error the proxies are a list: `['private']`
void serve(app, { trustProxy: 'private' });

// @ts-expect-error a server of the app's own starts and stops it: no port, no signals
requestListener(app, { port: 3000 });
