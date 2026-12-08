import * as z from 'zod';

import { bytes, defineContract, defineContracts, formData, json, stream } from '@jobber-space/api';
import type { Contract } from '@jobber-space/api';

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

export const health = defineContract([
  { method: 'GET', path: '/health', meta: { public: true }, response: { 200: json<'ok'>() } },
] satisfies Contract<z.input<typeof meta>>);

export const api = defineContracts([flows, health], {
  common: { 400: 'errors.validation', 401: 'errors.session-required' },
  meta,
});

/** A contract whose meta the app's schema doesn't take: it is written, but never joined. */
export const loose = defineContract([
  { method: 'GET', path: '/open', meta: { public: false }, response: { 204: null } },
]);

// @ts-expect-error a contract whose meta the API's schema doesn't take
defineContracts([loose], { meta });

defineContract([
  // @ts-expect-error a value the app's meta doesn't take, hinted where it is written
  { method: 'GET', path: '/open', meta: { public: false }, response: { 204: null } },
] satisfies Contract<z.input<typeof meta>>);

const scoped = z.object({ scope: z.string() });
const scopedContract = defineContract([
  { method: 'GET', path: '/scoped', meta: { scope: 'flows' }, response: { 204: null } },
]);
const unscoped = defineContract([{ method: 'GET', path: '/scoped', response: { 204: null } }]);

defineContracts([scopedContract], { meta: scoped });
// @ts-expect-error a meta with a required field is required of every operation
defineContracts([unscoped], { meta: scoped });
