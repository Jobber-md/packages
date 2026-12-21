import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createReadStream } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { get } from 'node:http';
import type { IncomingMessage } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';

import * as z from 'zod';

import { bytes, defineContract, stream } from '@jobber-space/api';
import { Api, defineApp } from '@jobber-space/api/app';
import type { App, ReportEvent } from '@jobber-space/api/app';
import { serve } from '@jobber-space/api/node';
import { cacheControl, events } from '@jobber-space/api/server';

/* A file and a stream of events over `/node`: written as they are, and the web's to a hook. */

const file = defineContract([{ method: 'GET', path: '/file', response: { 200: bytes() } }]);
const live = defineContract([
  { method: 'GET', path: '/live', response: { 200: stream({ tick: z.number() }) } },
]);

type FileBody = Blob | ReadableStream<Uint8Array> | AsyncIterable<Uint8Array> | Uint8Array | string;

const fileApp = (body: () => FileBody) =>
  defineApp().use(
    new Api({ name: 'file', contract: file }).get('/file', ({ response }) => response(200, body())),
  );

/** The app at a server for as long as the test uses it. */
async function served(app: App, use: (at: string) => Promise<void>) {
  const server = await serve(app, { port: 0, signals: false, drainMs: 500 });

  try {
    await use(`http://127.0.0.1:${server.port}`);
  } finally {
    await server.stop();
  }
}

/** Until it holds, or the test fails. */
async function until(holds: () => boolean) {
  for (let tries = 0; !holds(); tries++) {
    assert.ok(tries < 200, 'It never came to hold');
    await sleep(5);
  }
}

test('a file of a known size says its length; one read as it is sent comes whole', async () => {
  async function* pieces() {
    yield Buffer.from('A');
    yield Buffer.from('');
    yield Buffer.from('nă');
  }

  const bodies: [FileBody, string | null, string][] = [
    ['Ană', '4', 'application/octet-stream'],
    [Buffer.from('xAnă').subarray(1), '4', 'application/octet-stream'],
    [new Blob(['Ană'], { type: 'text/plain' }), '4', 'text/plain'],
    [new Blob(['Ană']).stream(), null, 'application/octet-stream'],
    [pieces(), null, 'application/octet-stream'],
  ];

  for (const [body, length, type] of bodies) {
    await served(
      fileApp(() => body),
      async (at) => {
        const answer = await fetch(`${at}/file`);

        assert.equal(answer.headers.get('content-length'), length);
        assert.equal(answer.headers.get('content-type'), type);
        assert.equal(await answer.text(), 'Ană');
      },
    );
  }

  const answer = await fileApp(pieces).fetch(new Request('https://app.example.com/file'));

  assert.equal(await answer.text(), 'Ană');
});

test('a file of the disk is sent as it is read, and one that isn’t there is a 500', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'api-'));
  const path = join(folder, 'a.bin');
  const content = Buffer.alloc(300_000, 'ană');

  await writeFile(path, content);

  try {
    await served(
      fileApp(() => createReadStream(path)),
      async (at) => {
        assert.deepEqual(Buffer.from(await (await fetch(`${at}/file`)).arrayBuffer()), content);
      },
    );

    const reports: string[] = [];

    await served(
      fileApp(() => createReadStream(join(folder, 'none'))).on(
        'report',
        ({ report }: ReportEvent) => {
          reports.push(report.kind);
        },
      ),
      async (at) => {
        assert.equal((await fetch(`${at}/file`)).status, 500);
      },
    );
    assert.deepEqual(reports, ['error']);
  } finally {
    await rm(folder, { recursive: true });
  }
});

test('a file that fails halfway is cut and reported; one its client leaves is let go', async () => {
  const reports: string[] = [];
  let closed = 0;

  async function* failing() {
    yield Buffer.from('half');
    throw new Error('disk');
  }

  async function* endless() {
    try {
      for (;;) {
        yield Buffer.alloc(64 * 1024);
      }
    } finally {
      closed += 1;
    }
  }

  await served(
    fileApp(failing).on('report', ({ report }) => {
      reports.push(report.kind === 'error' ? String(report.error) : report.kind);
    }),
    async (at) => {
      await assert.rejects(async () => (await fetch(`${at}/file`)).text());
    },
  );
  assert.deepEqual(reports, ['Error: disk']);

  await served(fileApp(endless), async (at) => {
    const leaving = new AbortController();
    const answer = await fetch(`${at}/file`, { signal: leaving.signal });

    await answer.body!.getReader().read();
    leaving.abort();
    await until(() => closed === 1);

    // A HEAD has no body: the file is let go at once.
    assert.equal((await fetch(`${at}/file`, { method: 'HEAD' })).status, 200);
    await until(() => closed === 2);
  });
});

test('a hook changes a file’s and a stream’s headers, or answers with its stream', async () => {
  async function* ticks() {
    yield { event: 'tick' as const, data: 1 };
    yield { event: 'tick' as const, data: 2 };
  }

  const text = 'event: tick\ndata: 1\n\nevent: tick\ndata: 2\n\n';

  for (const again of [false, true]) {
    const app = defineApp()
      .on('response', ({ response }) => {
        if (!again) {
          response.headers.set('x-hook', 'yes');

          return;
        }

        const headers = new Headers(response.headers);

        headers.set('x-hook', 'yes');

        return new Response(response.body, { status: response.status, headers });
      })
      .use(
        new Api({ name: 'file', contract: file })
          .use(cacheControl('max-age=60'))
          .get('/file', ({ response }) => response(200, 'Ana')),
      )
      .use(
        new Api({ name: 'live', contract: live }).get('/live', ({ response }) =>
          response(200, ticks()),
        ),
      );

    await served(app, async (at) => {
      const sent = await fetch(`${at}/file`);
      const streamed = await fetch(`${at}/live`);

      assert.equal(sent.headers.get('cache-control'), 'max-age=60');
      assert.equal(sent.headers.get('content-length'), again ? null : '3');
      assert.deepEqual([sent.headers.get('x-hook'), await sent.text()], ['yes', 'Ana']);
      assert.deepEqual([streamed.headers.get('x-hook'), await streamed.text()], ['yes', text]);
    });
  }
});

/** An app whose stream stays open, and what it knows of its sources. */
function liveApp(keepAliveMs?: number) {
  const seen = { started: 0, stopped: 0 };
  const app = defineApp(keepAliveMs === undefined ? {} : { keepAliveMs }).use(
    new Api({ name: 'live', contract: live }).get('/live', async ({ request, response }) => {
      if (request.headers.has('x-slow')) {
        await sleep(60);
      }

      return response(
        200,
        events(() => {
          seen.started += 1;

          return () => {
            seen.stopped += 1;
          };
        }),
      );
    }),
  );

  return { app, seen };
}

test('a stream opens before its first event, is kept alive, and ends as its client leaves', async () => {
  const { app, seen } = liveApp(20);

  await served(app, async (at) => {
    const asked = get(`${at}/live`);
    const [answer] = (await once(asked, 'response')) as [IncomingMessage];

    assert.equal(answer.headers['content-type'], 'text/event-stream');

    const [chunk] = (await once(answer, 'data')) as [Buffer];

    assert.equal(chunk.toString(), ': keep-alive\n\n');
    asked.destroy();
    await until(() => seen.stopped === 1);
  });
});

test('a stream with no event yet opens at once', async () => {
  const { app, seen } = liveApp();

  await served(app, async (at) => {
    const answer = await fetch(`${at}/live`, { signal: AbortSignal.timeout(1000) });

    assert.equal(answer.status, 200);
    assert.equal(seen.started, 1);
  });

  // The server's stop ended it, with nothing more to come.
  assert.equal(seen.stopped, 1);
});

test('a client that left before its stream was ready leaves no source behind', async () => {
  const { app, seen } = liveApp();

  await served(app, async (at) => {
    const asked = get(`${at}/live`, { headers: { 'x-slow': '1' } });

    asked.on('error', () => {});
    await once(asked, 'finish');
    await sleep(20);
    asked.destroy();
    await sleep(100);
    assert.equal(seen.started, seen.stopped);
  });
});
