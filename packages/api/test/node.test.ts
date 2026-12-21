import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { Agent, createServer, request as send } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract, formData, stream } from '@jobber-space/api';
import {
  Api,
  defineApp,
  requestListener,
  serve,
  events,
  exchangeOf,
} from '@jobber-space/api/server';

/* `serve`: an app on a real `node:http` server, behind proxies, stopped in order. Invented data. */

const ops = defineContract([
  {
    method: 'POST',
    path: '/notes',
    body: z.object({ text: z.string() }),
    response: { 201: z.object({ text: z.string() }) },
  },
  {
    method: 'GET',
    path: '/who',
    response: { 200: z.object({ ip: z.string(), host: z.string() }) },
  },
  { method: 'POST', path: '/sign-in', response: { 204: null } },
  { method: 'GET', path: '/slow', response: { 200: z.string() } },
  { method: 'GET', path: '/ticks', response: { 200: stream({ tick: z.number() }) } },
]);

/** An app of one module, and what it saw: its start and stop, a slow request let through by hand. */
function makeApp() {
  const seen: string[] = [];
  let release = () => {};
  const notes = new Api({
    name: 'notes',
    contract: ops,
    start: () => {
      seen.push('started');
    },
    drain: () => {
      seen.push('drained');
    },
    stop: () => {
      seen.push('stopped');
    },
  })
    .post('/notes', ({ body, response }) => response(201, body))
    .get('/who', ({ request, response }) => {
      const { ip = '', host = '' } = exchangeOf(request);

      return response(200, { ip, host });
    })
    .post('/sign-in', ({ responseHeaders, response }) => {
      responseHeaders.append('set-cookie', 'session=s1; HttpOnly');
      responseHeaders.append('set-cookie', 'theme=dark');

      return response(204);
    })
    .get('/slow', async ({ response }) => {
      seen.push('slow begun');
      await new Promise<void>((resolve) => {
        release = resolve;
      });

      return response(200, 'done');
    })
    .get('/ticks', ({ response }) =>
      response(
        200,
        events<{ event: 'tick'; data: number }>((emit) => {
          emit('tick', 1);

          return () => seen.push('ticks ended');
        }),
      ),
    );
  const app = defineApp().use(notes);

  return { app, seen, release: () => release() };
}

const until = async (check: () => boolean) => {
  while (!check()) {
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
};

test('serve: the app started, its requests and answers as the web’s, a body in, each cookie apart', async () => {
  const { app, seen } = makeApp();
  const server = await serve(app, { port: 0, host: '127.0.0.1', signals: false });
  const at = `http://127.0.0.1:${server.port}`;

  assert.deepEqual(seen, ['started']);

  const created = await fetch(`${at}/notes`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'Buy milk' }),
  });

  assert.equal(created.status, 201);
  // A JSON answer is written at once, its length known, not a chunk at a time.
  assert.equal(created.headers.get('content-length'), '19');
  assert.equal(created.headers.get('transfer-encoding'), null);
  assert.deepEqual(await created.json(), { text: 'Buy milk' });

  const signedIn = await fetch(`${at}/sign-in`, { method: 'POST' });

  assert.deepEqual(signedIn.headers.getSetCookie(), ['session=s1; HttpOnly', 'theme=dark']);

  const head = await fetch(`${at}/who`, { method: 'HEAD' });

  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  assert.equal((await fetch(`${at}/nowhere`)).status, 404);

  await server.stop();
  assert.deepEqual(seen, ['started', 'drained', 'stopped']);
});

test('trustProxy: the caller behind a trusted proxy; without it, the socket’s own', async () => {
  const forwarded = {
    'x-forwarded-for': '198.51.100.7, 10.0.0.2',
    'x-forwarded-host': 'app.example.com:8443',
  };
  const trusting = await serve(makeApp().app, {
    port: 0,
    host: '127.0.0.1',
    signals: false,
    trustProxy: ['private'],
  });
  const plain = await serve(makeApp().app, { port: 0, host: '127.0.0.1', signals: false });

  try {
    const behind = await fetch(`http://127.0.0.1:${trusting.port}/who`, { headers: forwarded });
    const direct = await fetch(`http://127.0.0.1:${plain.port}/who`, { headers: forwarded });

    // From 127.0.0.1 (trusted), past 10.0.0.2 (trusted), to the caller; the host without its port.
    assert.deepEqual(await behind.json(), { ip: '198.51.100.7', host: 'app.example.com' });
    assert.deepEqual(await direct.json(), { ip: '127.0.0.1', host: '127.0.0.1' });
  } finally {
    await trusting.stop();
    await plain.stop();
  }

  // A proxy by name is none: the list is checked before anything starts.
  assert.throws(
    () => requestListener(makeApp().app, { trustProxy: ['proxy.example.com'] }),
    TypeError,
  );
  await assert.rejects(serve(makeApp().app, { trustProxy: ['10.0.0.0/x'] }), TypeError);
});

test('stop: no more requests, open streams ended, the app drained while those under way are answered, then stopped', async () => {
  const { app, seen, release } = makeApp();
  const server = await serve(app, { port: 0, host: '127.0.0.1', signals: false });
  const at = `http://127.0.0.1:${server.port}`;
  const ticks = await fetch(`${at}/ticks`);
  const reader = ticks.body!.getReader();

  assert.match(new TextDecoder().decode((await reader.read()).value), /event: tick/);

  const slow = fetch(`${at}/slow`);

  await until(() => seen.includes('slow begun'));

  const stopping = server.stop();

  // The stream ends at once; the slow request is still under way, and the app not stopped.
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    // Whatever was on its way before the end.
  }

  assert.ok(seen.includes('ticks ended'));
  // What winds down with the server already has, beside the request under way.
  assert.ok(seen.includes('drained'));
  assert.ok(!seen.includes('stopped'));
  assert.equal(server.stop(), stopping);

  release();
  assert.equal(await (await slow).text(), '"done"');
  await stopping;
  assert.equal(seen.at(-1), 'stopped');
  await assert.rejects(fetch(`${at}/who`));
});

test('serve: a port taken stops the app it started, and throws', async () => {
  const taken = createServer().listen(0, '127.0.0.1');

  await once(taken, 'listening');

  const { app, seen } = makeApp();
  const { port } = taken.address() as AddressInfo;

  await assert.rejects(serve(app, { port, host: '127.0.0.1', signals: false }), {
    code: 'EADDRINUSE',
  });
  assert.deepEqual(seen, ['started', 'drained', 'stopped']);
  taken.close();
});

test('requestListener: the app on a server of its own; a client that leaves ends its stream', async () => {
  const { app, seen } = makeApp();
  const server = createServer(requestListener(app)).listen(0, '127.0.0.1');

  await once(server, 'listening');

  const { port } = server.address() as AddressInfo;
  const leaving = new AbortController();
  const ticks = await fetch(`http://127.0.0.1:${port}/ticks`, { signal: leaving.signal });

  await ticks.body!.getReader().read();
  leaving.abort();
  await until(() => seen.includes('ticks ended'));
  server.closeAllConnections();
  server.close();
});

/** A form of one file, of as many bytes. */
const form = (size: number) =>
  `--b\r\ncontent-disposition: form-data; name="file"; filename="a.txt"\r\n\r\n${'x'.repeat(size)}\r\n--b--\r\n`;

test('a body cut at its limit: a 413, and the connection takes the next request', async () => {
  const limited = defineContract([
    {
      method: 'POST',
      path: '/files',
      body: formData({ stream: true, fileSize: 1024 }),
      response: { 204: null },
    },
    {
      method: 'POST',
      path: '/texts',
      body: z.object({ text: z.string() }),
      response: { 204: null },
    },
  ]);
  const files = new Api({ name: 'files', contract: limited, limits: { json: 1024 } })
    .post('/files', async ({ body, response }) => {
      for await (const part of body) {
        if (part.kind === 'file') {
          await new Response(part.stream).arrayBuffer();
        }
      }

      return response(204);
    })
    .post('/texts', ({ response }) => response(204));
  const server = await serve(defineApp().use(files), {
    port: 0,
    host: '127.0.0.1',
    signals: false,
  });
  // One connection, kept alive: a request on a dead one fails, a new one would hide it.
  const agent = new Agent({ keepAlive: true, maxSockets: 1 });
  const post = (path: string, type: string, body: string) =>
    new Promise<{ status: number | undefined; from: number | undefined }>((resolve, reject) => {
      const call = send(
        { port: server.port, path, method: 'POST', agent, headers: { 'content-type': type } },
        (answer) => {
          const from = answer.socket.localPort;

          answer.resume();
          answer.on('end', () => resolve({ status: answer.statusCode, from }));
        },
      );

      call.on('error', reject);
      // Two writes: chunked, so nothing says the size before it comes.
      call.write(body.slice(0, 10));
      call.end(body.slice(10));
    });

  try {
    const { status, from } = await post('/files', 'multipart/form-data; boundary=b', form(10));

    assert.equal(status, 204);

    for (const size of [5_000, 500_000]) {
      const refused = { status: 413, from };
      const text = JSON.stringify({ text: 'x'.repeat(size) });

      assert.deepEqual(
        await post('/files', 'multipart/form-data; boundary=b', form(size)),
        refused,
      );
      assert.deepEqual(await post('/texts', 'application/json', text), refused);
      assert.deepEqual(await post('/texts', 'application/json', '{"text":"small"}'), {
        status: 204,
        from,
      });
    }
  } finally {
    agent.destroy();
    await server.stop();
  }
});

/** A process serving an app (`node-process.ts`), sent SIGTERM `signals` times: how it ended. */
const runProcess = async (signals: number) => {
  const child = spawn(process.execPath, [new URL('./node-process.ts', import.meta.url).pathname], {
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  let out = '';
  const exited = once(child, 'exit') as Promise<[number | null, string | null]>;

  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk: string) => {
    out += chunk;
  });
  // A process that fails before it listens ends the wait too, and fails below.
  await Promise.race([until(() => out.includes('listening')), exited]);

  // One at a time: two sent together are delivered as one.
  for (let sent = 0; sent < signals; sent += 1) {
    child.kill('SIGTERM');
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  const [code, signal] = await exited;

  return { code, signal, out };
};

test('signals: SIGTERM stops the server and the app, and ends the process by SIGTERM; a second ends it at once', async () => {
  const once1 = await runProcess(1);

  // Ended by the signal it got, as a supervisor expects (143 in a shell), not as a clean exit.
  assert.equal(once1.signal, 'SIGTERM');
  assert.match(once1.out, /stopped/);

  // The module's stop takes long: a second signal doesn't wait for it.
  const twice = await runProcess(2);

  assert.equal(twice.signal, 'SIGTERM');
  assert.doesNotMatch(twice.out, /stopped/);
});
