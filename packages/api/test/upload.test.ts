import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract, defineContracts, formData } from '@jobber-space/api';
import { defineContext } from '@jobber-space/api/server';
import type { FormPart, HandlerInput } from '@jobber-space/api/server';

import { serve } from './fixtures.ts';

/* An upload read as it comes: its parts in order, each file a stream, its limits. */

const imports = defineContract([
  {
    method: 'POST',
    path: '/imports',
    body: formData({ stream: true, fileSize: 16, files: 2 }),
    response: { 201: z.array(z.string()) },
  },
]);

const api = defineContracts([imports], { common: { 400: 'errors.validation' } });
const context = defineContext(api, { context: () => ({}), limits: { form: 1024 } });

type Input = HandlerInput<(typeof imports)[0], object>;

/** A server whose one operation is the given handler; each part it reads is said in its answer. */
function serveUpload(handle: (input: Input) => Promise<string[]>) {
  const routes = context
    .routes(imports)
    .post('/imports', async (input) => input.response(201, await handle(input)));

  return serve(context, [routes], { statusCodes: { 413: 'errors.too-large' } }).server;
}

/** Every part, a file by its name and text. */
async function readAll(body: AsyncIterable<FormPart>): Promise<string[]> {
  const seen: string[] = [];

  for await (const part of body) {
    seen.push(
      part.kind === 'field'
        ? `${part.name}=${part.value}`
        : `${part.name}:${part.filename}:${part.type}=${await new Response(part.stream).text()}`,
    );
  }

  return seen;
}

/**
 * The form as it comes off the network, in chunks of `chunk` bytes, with the type that names
 * its boundary; its length said only when asked.
 */
async function sent(
  form: FormData,
  options: { chunk?: number; length?: boolean; onCancel?: () => void } = {},
): Promise<Request> {
  const encoded = new Response(form);
  const bytes = new Uint8Array(await encoded.arrayBuffer());
  const chunk = options.chunk ?? bytes.byteLength;
  let offset = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset >= bytes.byteLength) {
        controller.close();
        return;
      }

      controller.enqueue(bytes.slice(offset, offset + chunk));
      offset += chunk;
    },
    cancel: () => options.onCancel?.(),
  });

  return new Request('http://api.example.com/imports', {
    method: 'POST',
    headers: {
      'content-type': encoded.headers.get('content-type') ?? '',
      ...(options.length && { 'content-length': String(bytes.byteLength) }),
    },
    body,
    duplex: 'half',
  } as RequestInit);
}

const read = async (response: Response) => ({
  status: response.status,
  body: await response.json(),
});

function formOf(...entries: readonly [string, string | File][]): FormData {
  const data = new FormData();

  for (const [name, value] of entries) {
    data.append(name, value);
  }

  return data;
}

const oneFile = () => new File(['x'], 'one.txt');

test('the parts in order: the fields as text, each file a stream of its bytes', async () => {
  const server = serveUpload(async ({ body }) => readAll(body));
  const parts = formOf(
    ['title', 'Q4 — план'],
    ['file', new File(['a,b\n1,2\n'], 'Счёт "42".csv', { type: 'text/csv' })],
    ['note', ''],
    ['raw', new File(['xyz'], 'raw.bin')],
  );
  const expected = [
    'title=Q4 — план',
    'file:Счёт "42".csv:text/csv=a,b\n1,2\n',
    'note=',
    'raw:raw.bin:application/octet-stream=xyz',
  ];

  assert.deepEqual(await read(await server.fetch(await sent(parts))), {
    status: 201,
    body: expected,
  });

  // A boundary cut between chunks, a byte at a time, is found all the same.
  assert.deepEqual(await read(await server.fetch(await sent(parts, { chunk: 1 }))), {
    status: 201,
    body: expected,
  });
});

test('a file over its size is a 413, whatever the handler made of it', async () => {
  const server = serveUpload(async ({ body }) => {
    try {
      return await readAll(body);
    } catch {
      return ['swallowed'];
    }
  });
  const answer = await read(
    await server.fetch(
      await sent(formOf(['file', new File(['x'.repeat(17)], 'big.txt')]), { chunk: 4 }),
    ),
  );

  assert.equal(answer.status, 413);
  assert.equal(answer.body.code, 'errors.too-large');

  // A file of its size passes.
  assert.equal(
    (await server.fetch(await sent(formOf(['file', new File(['x'.repeat(16)], 'max.txt')]))))
      .status,
    201,
  );
});

test('a file more than the operation takes, and fields over the memory limit, are a 413', async () => {
  const server = serveUpload(async ({ body }) => readAll(body));
  assert.equal(
    (await server.fetch(await sent(formOf(['a', oneFile()], ['b', oneFile()], ['c', oneFile()]))))
      .status,
    413,
  );
  assert.equal((await server.fetch(await sent(formOf(['note', 'n'.repeat(1100)])))).status, 413);
});

test('a body that says it is larger than the limits allow is a 413 before the handler', async () => {
  let called = false;
  const server = serveUpload(async () => {
    called = true;

    return [];
  });
  const answer = await server.fetch(
    await sent(formOf(['note', 'n'.repeat(1100)]), { length: true }),
  );

  assert.equal(answer.status, 413);
  assert.equal(called, false);
});

test("a file the handler doesn't read is read past; its stream fails once the next part is asked for", async () => {
  const server = serveUpload(async ({ body }) => {
    const seen: string[] = [];
    let skipped: ReadableStream<Uint8Array> | undefined;

    for await (const part of body) {
      if (part.kind === 'file') {
        skipped = part.stream;
        seen.push(`skipped ${part.filename}`);
      } else {
        seen.push(`${part.name}=${part.value}`);
      }
    }

    await assert.rejects(new Response(skipped).text(), /next part/);

    return seen;
  });

  assert.deepEqual(
    await read(
      await server.fetch(
        await sent(formOf(['file', new File(['skip me'], 'a.txt')], ['after', 'yes']), {
          chunk: 3,
        }),
      ),
    ),
    { status: 201, body: ['skipped a.txt', 'after=yes'] },
  );
});

test('a file kept past the loop is read; the rest of a body the handler leaves is not', async () => {
  let cancelled = false;
  const server = serveUpload(async ({ body }) => {
    for await (const part of body) {
      if (part.kind === 'file') {
        return [await new Response(part.stream).text()];
      }
    }

    return [];
  });

  assert.deepEqual(
    await read(
      await server.fetch(
        await sent(formOf(['file', new File(['first'], 'a.txt')], ['after', 'never read']), {
          chunk: 8,
          onCancel: () => {
            cancelled = true;
          },
        }),
      ),
    ),
    { status: 201, body: ['first'] },
  );
  assert.equal(cancelled, true);
});

test('a body cut before its last boundary, or not a form, is a 400', async () => {
  const server = serveUpload(async ({ body }) => readAll(body));
  const encoded = new Response(formOf(['note', 'hello']));
  const bytes = new Uint8Array(await encoded.arrayBuffer());
  const cut = await server.fetch(
    new Request('http://api.example.com/imports', {
      method: 'POST',
      headers: { 'content-type': encoded.headers.get('content-type') ?? '' },
      body: bytes.slice(0, bytes.byteLength - 10),
    }),
  );

  assert.equal(cut.status, 400);
  assert.equal((await cut.json()).code, 'errors.validation');

  const json = await server.fetch(
    new Request('http://api.example.com/imports', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    }),
  );

  assert.equal(json.status, 400);
});

test('a urlencoded form is its fields', async () => {
  const server = serveUpload(async ({ body }) => readAll(body));
  const answer = await server.fetch(
    new Request('http://api.example.com/imports', {
      method: 'POST',
      body: new URLSearchParams({ title: 'Q4', note: 'a&b' }),
    }),
  );

  assert.deepEqual(await read(answer), { status: 201, body: ['title=Q4', 'note=a&b'] });
});

test('formData() refuses a size or a count that is no whole number above 0', () => {
  assert.throws(() => formData({ stream: true, fileSize: 0 }), /fileSize/);
  assert.throws(() => formData({ stream: true, fileSize: 1, files: 1.5 }), /files/);
  assert.deepEqual(formData({ stream: true, fileSize: 10 }), {
    kind: 'form',
    stream: true,
    fileSize: 10,
    files: 1,
  });
});
