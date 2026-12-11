import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { DataList } from '../dist/components/data-list/data-list.js';
import { Table, TableCell } from '../dist/components/table/table.js';
import { TextLink } from '../dist/components/text-link/text-link.js';

/*
 * The display components whose looks are CSS (skeleton.css, avatar.css …): their axes reach the
 * element as `data-*`, defaults too, and a className is the app's alone.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

const src = new URL('../src/', import.meta.url).pathname;

/** The attributes of the first element in `html`, or of the first with the slot given, by name. */
function attributesOf(html, slot) {
  const start = slot ? html.search(new RegExp(`<[a-z]+ [^>]*data-slot="${slot}"`)) : 0;
  const tag = html.slice(start, html.indexOf('>', start));

  return Object.fromEntries(
    [...tag.matchAll(/ ([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]),
  );
}

/** Each case's element (the first, or the one with `slot`) has exactly the attributes expected. */
function assertAttributes(cases) {
  for (const { html, slot, expected } of cases) {
    assert.deepEqual(attributesOf(html, slot), expected);
  }
}

/** Every .tsx file under a folder. */
async function sources(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.tsx'))
    .map((entry) => join(entry.parentPath, entry.name));
}

test('DataList, Table and TextLink: their axes as data-*, defaults too, a className as it is', () => {
  assertAttributes([
    {
      html: render(DataList, { className: 'app' }),
      expected: {
        'data-slot': 'data-list',
        'data-orientation': 'vertical',
        'data-size': 'md',
        class: 'app',
      },
    },
    {
      html: render(Table, { className: 'app' }),
      slot: 'table',
      expected: { 'data-slot': 'table', 'data-layout': 'table', 'data-size': 'md', class: 'app' },
    },
    {
      html: render(TextLink, { href: '#plan', className: 'app' }, 'Plan'),
      expected: {
        href: '#plan',
        class: 'app',
        'data-slot': 'text-link',
        'data-underline': 'always',
      },
    },
  ]);

  assert.match(
    render(Table, {}, h('tbody', {}, h('tr', {}, h(TableCell, {}, '1')))),
    /<td data-slot="table-cell" data-kind="default">/,
  );
});

test('No moved component draws its look from a recipe, a class merge or a cached look', async () => {
  const moved = [
    'breadcrumb',
    'contents',
    'data-list',
    'flag',
    'pagination',
    'skip-nav',
    'table',
    'text-link',
  ];

  const theme = await readFile(join(src, 'styles/theme.css'), 'utf8');

  for (const name of moved) {
    assert.ok(theme.includes(`../components/${name}/${name}.css`), `theme.css imports ${name}.css`);

    for (const file of await sources(join(src, 'components', name))) {
      const code = await readFile(file, 'utf8');

      assert.doesNotMatch(code, /from '#\/utils\/(tv|variant-cache)\.js'|\.styles\.js'/, file);

      assert.doesNotMatch(code, /mergeClass|\bcn\(/, file);
    }
  }
});
