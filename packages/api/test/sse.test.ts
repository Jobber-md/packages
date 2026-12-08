import assert from 'node:assert/strict';
import { test } from 'node:test';

// The format is internal, with no entry of the package, so it is tested from its build: what the
// reader reads back is what the writer wrote.
import { createSseReader, isEventStream, writeComment, writeEvent } from '../dist/sse.js';
import type { SseEvent } from '../dist/sse.js';

function readAll(...chunks: string[]) {
  const events: SseEvent[] = [];
  const feed = createSseReader({ onEvent: (event) => events.push(event) });

  for (const chunk of chunks) {
    feed(chunk);
  }

  return events;
}

test('an event the writer wrote is the one the reader reads, a line break in its data too', () => {
  const text = writeEvent('note', 'one\ntwo\r\nthree') + writeComment('keep-alive');

  assert.equal(text, 'event: note\ndata: one\ndata: two\ndata: three\n\n: keep-alive\n\n');
  assert.deepEqual(readAll(text), [{ event: 'note', data: 'one\ntwo\nthree' }]);
});

test('the reader takes the stream however it is cut, a CRLF split between chunks too', () => {
  assert.deepEqual(readAll('event: a\r', '\ndata: 1\r\n\r\nda', 'ta: 2\n\n'), [
    { event: 'a', data: '1' },
    { event: 'message', data: '2' },
  ]);
});

test("an event's name is one line", () => {
  assert.throws(() => writeEvent('a\nb', '1'), /one line/);
});

test('a Content-Type is an event stream whatever its parameters, and no other type is', () => {
  assert.ok(isEventStream('text/event-stream'));
  assert.ok(isEventStream('Text/Event-Stream; charset=utf-8'));
  assert.ok(!isEventStream('text/event-streams'));
  assert.ok(!isEventStream(null));
});
