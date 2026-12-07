import * as z from 'zod';

import { bytes, contract, formData, group, json, noBody, stream } from '../dist/index.js';

/* One contract for every test: invented operations, invented data. */

export const Problem = z.object({ code: z.string() });

export const Flow = z.object({ id: z.string(), name: z.string() });

export const flows = group({
  list: {
    method: 'GET',
    path: '/flows',
    query: z.object({
      page: z.coerce.number().int().min(1).optional(),
      tag: z.union([z.string(), z.array(z.string())]).optional(),
    }),
    responses: { 200: z.array(Flow) },
  },
  publish: {
    method: 'POST',
    path: '/flows/:flow/publish',
    headers: z.object({ 'x-tenant-id': z.string().min(1) }),
    body: z.object({ note: z.string().max(10).optional() }),
    responses: { 200: Flow, 202: noBody(), 409: z.object({ code: z.literal('conflict') }) },
  },
  remove: {
    method: 'DELETE',
    path: '/flows/:flow',
    params: z.object({ flow: z.uuid() }),
    responses: { 204: noBody(), 404: json() },
  },
  progress: {
    method: 'GET',
    path: '/flows/:flow/progress',
    responses: { 200: stream({ progress: z.object({ done: z.number() }), note: json() }) },
  },
  recording: { method: 'GET', path: '/flows/:flow/recording', responses: { 200: bytes() } },
  upload: { method: 'POST', path: '/flows/import', body: formData(), responses: { 201: Flow } },
});

export const api = contract({
  routes: {
    flows,
    health: { check: { method: 'GET', path: '/health', responses: { 200: json() } } },
  },
  commonResponses: { 400: Problem, 404: Problem, 500: Problem },
  headers: z.object({ 'x-language': z.enum(['en', 'ro']).default('en') }),
});

/** A fetch that records each request and answers from a list, in order. */
export function fakeFetch(...answers) {
  const requests = [];

  const fetch = async (url, init = {}) => {
    requests.push({ url: String(url), ...init, headers: new Headers(init.headers) });
    const answer = answers.shift();

    if (answer instanceof Error) {
      throw answer;
    }

    return typeof answer === 'function' ? answer() : answer;
  };

  return { fetch, requests };
}

export function jsonResponse(status, body, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}
