import * as z from 'zod';

import {
  bytes,
  defineContract,
  defineContracts,
  defineMeta,
  formData,
  json,
  only,
  stream,
} from '@jobber-space/api';
import type { Json } from '@jobber-space/api';

/*
 * What a contract makes of its operations, for TypeScript: type checks alone, nothing runs. The
 * contract here is the one the checks of the server, the client and the streams are written
 * against.
 */

export type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

export declare function expect<T>(value: T): void;

// What the app says of its operations: here, that one is open to anyone, and the roles it needs.
export const meta = z.object({
  public: z.literal(true).optional(),
  roles: z.array(z.string()).default([]),
});

export const Flow = z.object({ id: z.string(), name: z.string(), createdAt: z.iso.datetime() });

export const flows = defineContract([
  {
    method: 'GET',
    path: '/flows',
    query: z.object({ page: z.coerce.number<number>().optional() }),
    response: { 200: z.array(Flow), 403: 'flows.list.forbidden' },
  },
  {
    method: 'GET',
    path: '/flows/search',
    query: z.object({ text: z.string() }),
    response: { 200: z.array(Flow) },
  },
  {
    method: 'POST',
    path: '/flows/:flow/publish',
    body: z.object({ note: z.string().optional() }),
    response: {
      200: Flow,
      202: null,
      403: 'flows.publish.forbidden',
      409: ['flows.publish.empty', 'flows.closed'],
    },
  },
  {
    method: 'DELETE',
    path: '/flows/:flow',
    params: z.object({ flow: z.uuid() }),
    response: { 204: null, 404: 'flows.not-found' },
  },
  {
    method: 'GET',
    path: '/flows/:flow/progress',
    response: { 200: stream({ progress: json<{ done: number }>(), done: Flow }) },
  },
  { method: 'GET', path: '/flows/:flow/recording', response: { 200: bytes() } },
  { method: 'POST', path: '/flows/import', body: formData(), response: { 201: Flow } },
]);

// The app's meta, said once: its contracts are written, and joined, with what it gives back.
const app = defineMeta(meta);

export const health = app.defineContract([
  { method: 'GET', path: '/health', meta: { public: true }, response: { 200: json<'ok'>() } },
]);

// A contract written for the app's meta keeps every literal: its method, path and answers.
expect<Same<(typeof health)[0]['path'], '/health'>>(true);
expect<Same<(typeof health)[0]['response'][200], Json<'ok'>>>(true);

export const api = app.defineContracts([flows, health], {
  common: { 400: 'errors.validation', 401: 'errors.session-required' },
});

/** A contract whose meta the app's schema doesn't take: it is written, but never joined. */
export const loose = defineContract([
  { method: 'GET', path: '/open', meta: { public: false }, response: { 204: null } },
]);

// @ts-expect-error a contract whose meta the API's schema doesn't take
app.defineContracts([loose]);

app.defineContract([
  // @ts-expect-error a value the app's meta doesn't take, where it is written
  { method: 'GET', path: '/open', meta: { public: false }, response: { 204: null } },
]);

app.defineContract([
  {
    method: 'GET',
    path: '/typo',
    // @ts-expect-error a key the app's meta doesn't know, beside one it does
    meta: { public: true, rols: ['admin'] },
    response: { 204: null },
  },
]);

// Without a schema, an API takes any meta, and the server sees it as written.
defineContracts([loose]);

const scoped = defineMeta(z.object({ scope: z.string() }));
const scopedContract = scoped.defineContract([
  { method: 'GET', path: '/scoped', meta: { scope: 'flows' }, response: { 204: null } },
]);
const unscoped = defineContract([{ method: 'GET', path: '/scoped', response: { 204: null } }]);

scoped.defineContracts([scopedContract]);
// @ts-expect-error a meta with a required field is required of every operation
scoped.defineContracts([unscoped]);
scoped.defineContract([
  // @ts-expect-error and where the operation is written
  { method: 'GET', path: '/scoped', response: { 204: null } },
]);

// A contract's defaults: a meta field they give is left out of each operation, a required one too.
const scopedByDefault = scoped.defineContract(
  [{ method: 'GET', path: '/scoped/all', response: { 204: null } }],
  { meta: { scope: 'flows' } },
);

scoped.defineContracts([scopedByDefault]);

scoped.defineContract([{ method: 'GET', path: '/scoped/none', response: { 204: null } }], {
  // @ts-expect-error a key the app's meta doesn't know, in the defaults too
  meta: { scope: 'flows', scop: 'x' },
});

/** A contract whose operations all take the tenant's header, unless one says otherwise. */
export const tenants = app.defineContract(
  [
    { method: 'GET', path: '/tenant/settings', response: { 200: json<{ name: string }>() } },
    {
      method: 'GET',
      path: '/tenant/open',
      meta: { public: true },
      headers: z.object({ 'x-trace': z.string() }),
      response: { 200: json<'open'>() },
    },
  ],
  { meta: { roles: ['owner'] }, headers: z.object({ 'x-tenant': z.string() }) },
);

// What an operation doesn't say, its contract's defaults do; what it says wins.
expect<Same<(typeof tenants)[0]['path'], '/tenant/settings'>>(true);
expect<Same<z.output<(typeof tenants)[0]['headers']>, { 'x-tenant': string }>>(true);
expect<Same<z.output<(typeof tenants)[1]['headers']>, { 'x-trace': string }>>(true);
expect<Same<(typeof tenants)[1]['meta']['public'], true>>(true);
expect<readonly string[]>(tenants[1].meta.roles);

/** An API whose operations add codes to a common status, or keep their own alone. */
export const merging = defineContracts(
  [
    defineContract([
      { method: 'GET', path: '/a', response: { 200: json<'a'>(), 401: 'a.expired' } },
      { method: 'GET', path: '/b', response: { 200: json<'b'>(), 401: only(['b.locked']) } },
    ]),
  ],
  { common: { 401: 'errors.session-required' }, statusCodes: { 404: 'errors.not-found' } },
);
