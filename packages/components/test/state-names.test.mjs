import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { stateNames } from '../dist/check-variants/state-names.js';

const read = (folder, files) =>
  readdirSync(folder, { recursive: true })
    .filter((file) => files.test(file))
    .map((file) => readFileSync(new URL(file, folder), 'utf8'))
    .join('\n');

/** Every `data-*` a source writes or reads: no comment's example, no slot's value (`data-list`). */
function namesIn(source) {
  const text = source.replaceAll(/\/\*[^]*?\*\/|data-slot=(["'])[^"']*\1/g, '');
  const written = text.matchAll(
    /(?:^|[\s"'`[(&{])data-([a-z][a-z0-9]*(?:-[a-z0-9]+)*)(?=["'`\]=:~|^$*\s])/gm,
  );
  const set = text.matchAll(/\bdataset\.([a-zA-Z]+)/g);

  return new Set([
    ...[...written].map(([, name]) => name),
    ...[...set].map(([, name]) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)),
  ]);
}

/** What isn't a part's: the look's own axes, and marks of a browser's password managers. */
const others = ['variant', 'tone', 'size', 'layout', 'dashlanecreated', 'lastpass-icon-root'];

test('every name a part writes a state by is kept from an app', () => {
  const uiSdk = ['@ui-sdk/core', '@ui-sdk/react'].map((name) =>
    read(new URL(`../node_modules/${name}/dist/`, import.meta.url), /\.js$/),
  );
  const src = new URL('../src/', import.meta.url);
  const kit = ['components/', 'sdk/', 'styles/'].map((folder) =>
    read(new URL(folder, src), /\.(tsx?|css)$/),
  );
  const names = namesIn([...uiSdk, ...kit].join('\n'));

  assert.ok(names.has('open'), fileURLToPath(src));
  assert.deepEqual(
    [...names].filter((name) => !stateNames.has(name) && !others.includes(name)),
    [],
    'names to add to src/check-variants/state-names.ts',
  );
  // `state` is an app's to write, on a TableRow that is selected, and still a state.
  assert.deepEqual(
    [...stateNames].filter((name) => !names.has(name) && name !== 'state'),
    [],
    'names no part writes any more',
  );
});
