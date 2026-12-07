import assert from 'node:assert/strict';
import { test } from 'node:test';

import { defineStreamCalls, defineStreamClient } from '../dist/stream.js';
import { api, flowId, makeServer } from './fixtures.mjs';

const fetchOf =
  (server, user) =>
  (url, init = {}) => {
    const headers = new Headers(init.headers);

    if (user) {
      headers.set('authorization', `Bearer ${user}`);
    }

    return server.fetch(new Request(url, { ...init, headers }));
  };

test('a stream read once, over the server: each event to its handler, checked by its schema', async () => {
  const { server } = makeServer();
  const calls = defineStreamCalls(api, {
    baseUrl: 'http://api.example.com/api',
    fetch: fetchOf(server, 'ana'),
    validate: true,
  });
  const progress = [];
  const notes = [];

  const result = await calls.get('/flows/:flow/progress', {
    params: { flow: flowId },
    events: { progress: (data) => progress.push(data.done), note: (data) => notes.push(data) },
  });

  assert.deepEqual(result, { ok: true, status: 200, data: undefined });
  assert.deepEqual(progress, [1, 2]);
  assert.deepEqual(notes, ['half way']);
});

test('a stream refused before it begins is a call’s refusal', async () => {
  const { server } = makeServer();
  const calls = defineStreamCalls(api, {
    baseUrl: 'http://api.example.com/api',
    fetch: fetchOf(server),
  });

  const result = await calls.get('/flows/:flow/progress', { params: { flow: flowId }, events: {} });

  assert.equal(result.kind, 'refused');
  assert.equal(result.status, 401);
});

test('a stream kept open hands its events to their handlers until it is closed', async () => {
  const { server } = makeServer();
  const open = defineStreamClient(api, {
    baseUrl: 'http://api.example.com/api',
    fetch: fetchOf(server, 'ana'),
  });
  const progress = [];
  let opened = 0;

  const close = open('/flows/:flow/progress', {
    params: { flow: flowId },
    events: { progress: (data) => progress.push(data.done) },
    onOpen: () => {
      opened += 1;
    },
  });

  await new Promise((resolve) => setTimeout(resolve, 50));
  close();

  assert.equal(opened, 1);
  // Without `validate`, data is taken as the server sent it: the server dropped the bad one.
  assert.deepEqual(progress, [1, 2]);
});
