import * as z from 'zod';

import { defineContract } from '@jobber-space/api';
import { Api, defineApp, exchangeOf, middleware } from '@jobber-space/api/server';
import type { AppOptions, Module, ApiOptions } from '@jobber-space/api/server';

/* An app of two modules, each its own API: invented resources, invented data. */

const items = defineContract([
  { method: 'GET', path: '/items', response: { 200: z.array(z.string()), 403: 'items.forbidden' } },
  {
    method: 'POST',
    path: '/items',
    body: z.object({ name: z.string().max(3, 'errors.too-long') }),
    response: { 201: z.string() },
  },
]);

export const bills = defineContract([
  {
    method: 'GET',
    path: '/bills/:bill',
    response: { 200: z.string(), 404: 'bills.not-found' },
  },
]);

const texts: Readonly<Record<string, string>> = {
  'errors.not-found': 'Nothing here',
  'errors.validation': 'Check the fields',
  'errors.too-long': 'At most 3 letters',
  'http-500': 'Something went wrong',
  'errors.maintenance': 'Back at {time}',
};

const appTranslate = (
  key: string,
  _request?: Request,
  values?: Readonly<Record<string, unknown>>,
) => (texts[key] ?? key).replace(/\{(\w+)\}/g, (_, name: string) => String(values?.[name]));

/** Who asked: the request's id, as the app gave it. */
const asker = middleware(({ request }) => ({ id: exchangeOf(request).id }));

/** The items module: its own common errors, and who asked at every route. */
export function itemsModule(log: string[] = [], options: ApiOptions = {}): Module {
  return new Api({
    name: 'items',
    contract: items,
    common: { 400: 'errors.validation' },
    ...options,
    start: () => {
      log.push('items started');
    },
    stop: () => {
      log.push('items stopped');
    },
  })
    .use(asker)
    .get('/items', ({ response, id }) => response(200, [id]))
    .post('/items', ({ body, response }) => response(201, body.name));
}

export function billsModule(log: string[] = []): Module {
  return new Api({
    name: 'bills',
    contract: bills,
    start: () => {
      log.push('bills started');
    },
    stop: () => {
      log.push('bills stopped');
    },
  }).get('/bills/:bill', ({ params, fail, response }) =>
    params.bill === 'b1' ? response(200, 'paid') : fail(404, 'bills.not-found'),
  );
}

export const makeApp = (options: AppOptions = {}) =>
  defineApp({
    prefix: '/api',
    translate: appTranslate,
    statusCodes: { 404: 'errors.not-found' },
    ...options,
  });

export const at = (path: string, init: RequestInit = {}) =>
  new Request(`http://api.example.com${path}`, init);
