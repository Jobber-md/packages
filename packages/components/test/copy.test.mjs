import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { COPIED_FOR, createCopier } from '../dist/copy/copier.js';
import { useCopy } from '../dist/copy/index.js';

/** What stands on the invented clipboard. */
let clipboard;

function give(name, value) {
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
}

beforeEach(() => {
  clipboard = undefined;
  mock.timers.enable({ apis: ['setTimeout'] });

  give('navigator', {
    clipboard: {
      writeText: async (text) => {
        clipboard = text;
      },
      write: async ([item]) => {
        clipboard = await (await item.data['text/plain']).text();
      },
    },
  });
  give(
    'ClipboardItem',
    class {
      constructor(data) {
        this.data = data;
      }
    },
  );
});

afterEach(() => {
  mock.timers.reset();
  delete globalThis.ClipboardItem;
  delete globalThis.reportError;
});

test('a text is copied, and says so for two seconds', async () => {
  const { copied, copy } = createCopier();
  const texts = [];

  await copy('ana@example.com', { onCopy: (text) => texts.push(text) });

  assert.equal(clipboard, 'ana@example.com');
  assert.deepEqual(texts, ['ana@example.com']);
  assert.equal(copied.get(), true);

  mock.timers.tick(COPIED_FOR - 1);
  assert.equal(copied.get(), true);

  mock.timers.tick(1);
  assert.equal(copied.get(), false);
});

test('copied again meanwhile, the two seconds start over', async () => {
  const { copied, copy } = createCopier();

  await copy('one', {});
  mock.timers.tick(COPIED_FOR - 500);
  await copy('two', {});
  mock.timers.tick(COPIED_FOR - 500);

  assert.equal(copied.get(), true);

  mock.timers.tick(500);
  assert.equal(copied.get(), false);
});

test('a text on its way reaches the clipboard as a promise, inside the press', async () => {
  const { copied, copy } = createCopier();
  const text = Promise.withResolvers();
  const write = mock.method(navigator.clipboard, 'write');

  const done = copy(text.promise, {});

  // Before any await: Safari refuses it later.
  assert.equal(write.mock.callCount(), 1);
  assert.equal(copied.get(), false);

  text.resolve('https://example.com/join/4F7K');
  await done;

  assert.equal(clipboard, 'https://example.com/join/4F7K');
  assert.equal(copied.get(), true);
});

test('a text on its way, in a browser without ClipboardItem', async () => {
  delete globalThis.ClipboardItem;

  const { copied, copy } = createCopier();

  await copy(Promise.resolve('later'), {});

  assert.equal(clipboard, 'later');
  assert.equal(copied.get(), true);
});

test('what fails goes to onError, and nothing says copied', async () => {
  const { copied, copy } = createCopier();
  const errors = [];
  const onError = (error) => errors.push(error);
  const refused = new Error('refused');
  const missing = new Error('no link');

  mock.method(navigator.clipboard, 'writeText', async () => {
    throw refused;
  });

  await copy('x', { onError });
  // The text's own error, not the browser's.
  await copy(Promise.reject(missing), { onError });

  // An insecure page has no clipboard at all.
  give('navigator', {});
  await copy('x', { onError });

  assert.equal(errors[0], refused);
  assert.equal(errors[1], missing);
  assert.ok(errors[2] instanceof TypeError);
  assert.equal(copied.get(), false);
});

test('without onError a failure is reported as uncaught', async () => {
  const report = mock.fn();
  const refused = new Error('refused');

  give('reportError', report);
  mock.method(navigator.clipboard, 'writeText', async () => {
    throw refused;
  });

  await createCopier().copy('x', {});

  assert.deepEqual(report.mock.calls[0].arguments, [refused]);
});

test('useCopy: a promise only for a text on its way, so a Button has no wait to show', async () => {
  let result;

  function Probe() {
    result = useCopy();

    return result.copied ? 'copied' : 'copy';
  }

  assert.equal(renderToStaticMarkup(h(Probe)), 'copy');
  assert.equal(result.copy('x'), undefined);

  const done = result.copy(Promise.resolve('y'));

  assert.ok(done instanceof Promise);
  await done;
});
