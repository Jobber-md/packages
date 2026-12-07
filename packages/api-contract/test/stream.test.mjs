import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSseReader } from '../dist/sse.js';
import { createStreamCalls, createStreamClient } from '../dist/stream.js';
import { api, chatId, chats, eventStream, fakeFetch, jsonResponse } from './fixtures.mjs';

function read(...chunks) {
  const seen = [];
  const feed = createSseReader({
    onEvent: (event) => seen.push(event),
    onId: (id) => seen.push({ id }),
    onRetry: (ms) => seen.push({ retry: ms }),
  });

  for (const chunk of chunks) {
    feed(chunk);
  }

  return seen;
}

test('the reader splits events on blank lines, whatever the line ends', () => {
  assert.deepEqual(read('﻿event: progress\r\ndata: {"done":1}\r\n\r\ndata: a\ndata: b\n\n'), [
    { event: 'progress', data: '{"done":1}' },
    { event: 'message', data: 'a\nb' },
  ]);
  // A CRLF cut between two chunks is one line end.
  assert.deepEqual(read('data: x\r', '\n\r', '\n'), [{ event: 'message', data: 'x' }]);
  assert.deepEqual(read('data: x\r\r'), [{ event: 'message', data: 'x' }]);
});

test('the reader passes ids and retries, and skips comments and empty events', () => {
  assert.deepEqual(
    read(': keep-alive\n\nid: 7\nretry: 500\nretry: soon\nevent: x\n\ndata:no space\n\n'),
    [{ id: '7' }, { retry: 500 }, { event: 'message', data: 'no space' }],
  );
});

test('a stream calls each handler with its checked data, and closes on a final refusal', async () => {
  const { fetch, requests } = fakeFetch(
    eventStream(
      'id: 1\nevent: progress\ndata: {"done":2}\n\n' +
        'event: progress\ndata: {"done":"two"}\n\n' +
        'event: note\ndata: "any"\n\n' +
        'event: other\ndata: 1\n\n' +
        'event: progress\ndata: not json\n\n',
    ),
    new Response(null, { status: 401 }),
  );

  const seen = [];
  let lost;
  const gone = new Promise((resolve) => {
    lost = resolve;
  });

  const open = createStreamClient({
    baseUrl: '/api',
    fetch,
    validate: api,
    headers: () => ({ 'x-language': 'ro' }),
  });

  // The first reopening waits 3 s, shortened here: the test only needs the second attempt.
  const realSetTimeout = globalThis.setTimeout;
  globalThis.setTimeout = (run, ms, ...rest) => realSetTimeout(run, Math.min(ms ?? 0, 5), ...rest);

  try {
    open('/flows/:flow/progress', {
      params: { flow: 'f1' },
      events: {
        progress: (data) => seen.push(['progress', data]),
        note: (data) => seen.push(['note', data]),
        other: (data) => seen.push(['other', data]),
      },
      onOpen: () => seen.push('open'),
      onLost: lost,
    });

    await gone;

    // The second attempt is refused for good: wait until it was made.
    while (requests.length < 2) {
      await new Promise((resolve) => realSetTimeout(resolve, 5));
    }

    await new Promise((resolve) => realSetTimeout(resolve, 20));
  } finally {
    globalThis.setTimeout = realSetTimeout;
  }

  assert.deepEqual(seen, ['open', ['progress', { done: 2 }], ['note', 'any']]);
  assert.equal(requests[0].url, '/api/flows/f1/progress');
  assert.equal(requests[0].headers.get('accept'), 'text/event-stream');
  assert.equal(requests[0].headers.get('x-language'), 'ro');
  assert.equal(requests[1].headers.get('last-event-id'), '1');
  assert.equal(requests.length, 2);
});

test('a stream read once: its events in order, then a success when it ends', async () => {
  const { fetch, requests } = fakeFetch(
    eventStream(
      'event: delta\ndata: {"text":"Hel"}\n\n' +
        'event: delta\ndata: {"text":1}\n\n' +
        'event: delta\ndata: {"text":"lo"}\n\n' +
        'event: done\ndata: {"id":"m1"}\n\n',
    ),
  );
  const calls = createStreamCalls({ baseUrl: '/api', fetch, validate: chats });
  const seen = [];

  const result = await calls.post('/chats/:chatId/messages', {
    params: { chatId },
    body: { text: 'hi' },
    events: {
      delta: (data) => seen.push(data.text),
      done: (data) => seen.push(data),
    },
  });

  assert.deepEqual(result, { ok: true, status: 200, data: undefined });
  // The delta its schema refuses is dropped.
  assert.deepEqual(seen, ['Hel', 'lo', { id: 'm1' }]);
  assert.equal(requests[0].method, 'POST');
  assert.equal(requests[0].url, `/api/chats/${chatId}/messages`);
  assert.equal(requests[0].body, '{"text":"hi"}');
  assert.equal(requests[0].headers.get('accept'), 'text/event-stream');
});

test("a stream refused before it begins is the contract's refusal, with the fallback's body for the rest", async () => {
  const { fetch } = fakeFetch(
    jsonResponse(404, { code: 'missing' }),
    new TypeError('fetch failed'),
  );
  const calls = createStreamCalls({
    baseUrl: '/api',
    fetch,
    fallback: (failure) => ({ code: failure.kind }),
  });
  const input = { params: { chatId }, body: { text: 'hi' }, events: {} };

  assert.deepEqual(await calls.post('/chats/:chatId/messages', input), {
    ok: false,
    kind: 'refused',
    status: 404,
    error: { code: 'missing' },
  });
  assert.deepEqual(await calls.post('/chats/:chatId/messages', input), {
    ok: false,
    kind: 'network',
    message: 'fetch failed',
    error: { code: 'network' },
  });
});

test('a stream the network cuts is a network failure after the events that came', async () => {
  let sent = false;
  const cut = new Response(
    new ReadableStream({
      // The first read gets an event; the next finds the connection gone.
      pull(controller) {
        if (sent) {
          controller.error(new TypeError('terminated'));
        } else {
          sent = true;
          controller.enqueue(new TextEncoder().encode('event: delta\ndata: {"text":"a"}\n\n'));
        }
      },
    }),
    { status: 200, headers: { 'content-type': 'text/event-stream' } },
  );
  const { fetch } = fakeFetch(cut);
  const calls = createStreamCalls({ baseUrl: '/api', fetch });
  const seen = [];

  const result = await calls.post('/chats/:chatId/messages', {
    params: { chatId },
    body: { text: 'hi' },
    events: { delta: (data) => seen.push(data.text) },
  });

  assert.deepEqual(seen, ['a']);
  assert.deepEqual(result, { ok: false, kind: 'network', message: 'terminated' });
});
