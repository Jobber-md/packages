import * as z from 'zod';

import { bytes, defineContract, defineContracts, formData, stream } from '@jobber-space/api';
import type { FormBody, StreamedForm } from '@jobber-space/api';

/*
 * What a contract makes of its operations, for TypeScript: type checks alone, nothing runs. The
 * contract here is the one the checks of the server, the client and the streams are written
 * against.
 */

export type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

export declare function expect<T>(value: T): void;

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
    response: { 200: stream({ progress: z.object({ done: z.number() }), done: Flow }) },
  },
  { method: 'GET', path: '/flows/:flow/recording', response: { 200: bytes() } },
  { method: 'POST', path: '/flows/import', body: formData(), response: { 201: Flow } },
  {
    method: 'POST',
    path: '/flows/import/stream',
    body: formData({ stream: true, fileSize: 25 * 1024 * 1024 }),
    response: { 201: Flow },
  },
]);

// An upload read whole is a FormData's; read as it comes, its parts', with a size for a file.
expect<Same<ReturnType<typeof formData<undefined>>, FormBody>>(true);
expect<StreamedForm>(formData({ stream: true, fileSize: 1024, files: 3 }));
// @ts-expect-error a file read as it comes has a size it may not pass
formData({ stream: true });

export const health = defineContract([
  { method: 'GET', path: '/health', response: { 200: z.literal('ok') } },
]);

// A contract keeps every literal: its method, path and answers.
expect<Same<(typeof health)[0]['path'], '/health'>>(true);
expect<Same<z.output<(typeof health)[0]['response'][200]>, 'ok'>>(true);

export const api = defineContracts([flows, health], {
  common: { 400: 'errors.validation', 401: 'errors.session-required' },
});

/** A contract the API isn't joined from: it is written, but never served by the API's server. */
export const loose = defineContract([{ method: 'GET', path: '/open', response: { 204: null } }]);

/** An API whose operations add codes to a common status. */
export const merging = defineContracts(
  [
    defineContract([
      { method: 'GET', path: '/a', response: { 200: z.literal('a'), 401: 'a.expired' } },
      { method: 'GET', path: '/b', response: { 200: z.literal('b') } },
    ]),
  ],
  { common: { 401: 'errors.session-required' } },
);
