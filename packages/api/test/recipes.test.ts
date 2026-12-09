import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as z from 'zod';

import { defineContract, defineContracts } from '@jobber-space/api';
import { defineApp, defineModule } from '@jobber-space/api/app';
import { defineClient } from '@jobber-space/api/client';
import { defineContext } from '@jobber-space/api/server';

/*
 * The README's recipes, as they are written there: an app tested through its client with no
 * network, and a page that runs against a mock app of the contracts it needs. Invented data.
 */

const Note = z.object({ id: z.string(), text: z.string() });

const notes = defineContract([
  {
    method: 'POST',
    path: '/notes',
    body: z.object({ text: z.string().min(1) }),
    response: { 201: Note },
  },
  { method: 'GET', path: '/notes/:note', response: { 200: Note, 404: 'notes.not-found' } },
]);

const people = defineContract([
  { method: 'GET', path: '/people', response: { 200: z.array(z.string()) } },
]);

const common = { 400: 'errors.validation' } as const;
const api = defineContracts([notes, people], { common });

/** The app's module of notes, kept in memory. */
function notesModule() {
  const context = defineContext(api, { context: () => ({}) });
  const kept = new Map<string, z.output<typeof Note>>();

  return defineModule({
    name: 'notes',
    context,
    routes: [
      context
        .routes(notes)
        .post('/notes', ({ body, response }) => {
          const note = { id: `n${String(kept.size + 1)}`, text: body.text };

          kept.set(note.id, note);

          return response(201, note);
        })
        .get('/notes/:note', ({ params, response, fail }) => {
          const note = kept.get(params.note);

          return note ? response(200, note) : fail(404, 'notes.not-found');
        }),
      context.routes(people).get('/people', ({ response }) => response(200, ['Ana'])),
    ],
  });
}

test('an app tested through its client: no network, every answer checked by the contract', async () => {
  const app = defineApp().use(notesModule());
  const http = defineClient<typeof api>()({
    baseUrl: 'http://app.test',
    validate: api,
    fetch: (input, init) => app.fetch(new Request(input, init)),
  });

  await app.start();

  const created = await http.post('/notes', { body: { text: 'Buy milk' } });

  assert.ok(created.ok);
  assert.deepEqual(created.data, { id: 'n1', text: 'Buy milk' });

  const found = await http.get('/notes/:note', { params: { note: 'n1' } });
  const missing = await http.get('/notes/:note', { params: { note: 'n9' } });
  const empty = await http.post('/notes', { body: { text: '' } });

  assert.ok(found.ok);
  assert.equal(found.data.text, 'Buy milk');
  assert.ok(!missing.ok && missing.kind === 'refused');
  assert.equal(missing.error.code, 'notes.not-found');
  // A checking client refuses a body its schema refuses before it is sent.
  assert.ok(!empty.ok && empty.kind === 'invalid');
  assert.equal(empty.part, 'body');

  await app.stop();
});

test('a page against a mock app: the contracts it mocks answer, the rest are a 404', async () => {
  // The mock serves the notes alone: an API of the contracts it mocks, joined with the same common codes.
  const mocked = defineContracts([notes], { common });
  const context = defineContext(mocked, { context: () => ({}) });
  const kept = [{ id: 'n1', text: 'Buy milk' }];
  const mock = defineApp().use(
    defineModule({
      name: 'mock',
      context,
      routes: [
        context
          .routes(notes)
          .post('/notes', ({ body, response }) => response(201, { id: 'n2', text: body.text }))
          .get('/notes/:note', ({ params, response, fail }) => {
            const note = kept.find((one) => one.id === params.note);

            return note ? response(200, note) : fail(404, 'notes.not-found');
          }),
      ],
    }),
  );
  // The page's own client, typed by the whole API, its `fetch` the mock's.
  const http = defineClient<typeof api>()({
    baseUrl: 'http://app.test',
    fetch: (input, init) => mock.fetch(new Request(input, init)),
  });

  const found = await http.get('/notes/:note', { params: { note: 'n1' } });
  const unmocked = await http.get('/people');

  assert.ok(found.ok);
  assert.equal(found.data.text, 'Buy milk');
  // An address the mock doesn't have is its app's 404, by the status's code.
  assert.ok(!unmocked.ok && unmocked.kind === 'refused');
  assert.deepEqual([unmocked.status, unmocked.error.code], [404, 'http-404']);
});
