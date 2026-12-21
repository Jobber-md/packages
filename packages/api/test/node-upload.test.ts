import assert from 'node:assert/strict';
import { Agent, request as send } from 'node:http';
import type { IncomingMessage } from 'node:http';
import { test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';

import * as z from 'zod';

import { defineContract, formData } from '@jobber-space/api';
import { Api, defineApp, serve } from '@jobber-space/api/server';

/* A body read from Node's own request: an upload and a JSON, whole, over a limit, or left amid. */

const MiB = 1024 * 1024;

const files = defineContract([
  {
    method: 'POST',
    path: '/files',
    body: formData({ stream: true, fileSize: 2 * MiB }),
    response: { 200: z.object({ size: z.number(), plain: z.boolean() }) },
  },
  { method: 'POST', path: '/names', body: z.array(z.string()), response: { 200: z.number() } },
]);

/** A form of one file, with its boundary. */
const formOf = (file: Buffer) =>
  Buffer.concat([
    Buffer.from('--b\r\ncontent-disposition: form-data; name="file"; filename="a.bin"\r\n\r\n'),
    file,
    Buffer.from('\r\n--b--\r\n'),
  ]);
const MULTIPART = 'multipart/form-data; boundary=b';

async function listen() {
  const failed: string[] = [];
  const app = defineApp({ limits: { json: MiB } }).use(
    new Api({ name: 'files', contract: files })
      .post('/files', async ({ body, response }) => {
        let size = 0;
        let plain = true;

        try {
          for await (const part of body) {
            if (part.kind === 'file') {
              for await (const chunk of part.stream) {
                size += chunk.byteLength;
                plain &&= !Buffer.isBuffer(chunk);
              }
            }
          }
        } catch (error) {
          failed.push(error instanceof Error ? error.constructor.name : String(error));

          throw error;
        }

        return response(200, { size, plain });
      })
      .post('/names', ({ body, response }) => response(200, body.length)),
  );
  const server = await serve(app, { port: 0, host: '127.0.0.1', signals: false, drainMs: 500 });

  return { port: server.port, failed, stop: () => server.stop() };
}

test('bodies on one connection: a large one, one over its limit, and the next after each', async () => {
  const server = await listen();
  const agent = new Agent({ keepAlive: true, maxSockets: 1 });
  const ports = new Set<number | undefined>();

  /** A body sent on the one connection, in pieces when its length isn't said. */
  const post = (path: string, type: string, body: Buffer, chunked = false) =>
    new Promise<{ status: number | undefined; text: string }>((resolve, reject) => {
      const call = send(
        {
          port: server.port,
          host: '127.0.0.1',
          path,
          agent,
          method: 'POST',
          headers: {
            'content-type': type,
            ...(chunked
              ? { 'transfer-encoding': 'chunked' }
              : { 'content-length': String(body.byteLength) }),
          },
        },
        (answer: IncomingMessage) => {
          let text = '';

          ports.add(answer.socket.localPort);
          answer.setEncoding('utf8');
          answer.on('data', (piece: string) => {
            text += piece;
          });
          answer.on('end', () => resolve({ status: answer.statusCode, text }));
        },
      );

      call.on('error', reject);
      call.end(body);
    });

  try {
    const names = Buffer.from(JSON.stringify(Array.from({ length: 50_000 }, () => 'Ana')));

    for (const chunked of [false, true]) {
      const whole = await post('/files', MULTIPART, formOf(Buffer.alloc(MiB, 'a')), chunked);

      assert.deepEqual(whole, { status: 200, text: `{"size":${MiB},"plain":true}` });
      assert.equal(
        (await post('/files', MULTIPART, formOf(Buffer.alloc(3 * MiB)), chunked)).status,
        413,
      );
      assert.equal((await post('/names', 'application/json', names, chunked)).text, '50000');
      assert.equal(
        (await post('/names', 'application/json', Buffer.alloc(2 * MiB, ' '), chunked)).status,
        413,
      );
      assert.equal((await post('/names', 'application/json', Buffer.from('[]'))).text, '0');
    }

    assert.equal(ports.size, 1);
  } finally {
    agent.destroy();
    await server.stop();
  }
});

test('a client that leaves amid its file ends the handler’s reading, and the server goes on', async () => {
  const server = await listen();

  try {
    const call = send({
      port: server.port,
      host: '127.0.0.1',
      path: '/files',
      method: 'POST',
      headers: { 'content-type': MULTIPART, 'content-length': String(MiB) },
    });

    call.on('error', () => {});
    call.write(formOf(Buffer.alloc(100_000)).subarray(0, 90_000));
    await sleep(50);
    call.destroy();

    for (let tries = 0; server.failed.length === 0; tries++) {
      assert.ok(tries < 100, 'The handler never heard of it');
      await sleep(10);
    }

    const next = await fetch(`http://127.0.0.1:${server.port}/names`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '["Ana"]',
    });

    assert.equal(await next.text(), '1');
  } finally {
    await server.stop();
  }
});
