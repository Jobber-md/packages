import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { MessageBubble, Message } from '../dist/components/message/message.js';
import { Tabs, TabsList, TabsTab } from '../dist/components/tabs/tabs.js';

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

/** Every .tsx file under a folder. */
async function sources(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.tsx'))
    .map((entry) => join(entry.parentPath, entry.name));
}

test('Message: its side and its bubble as data-*, defaults too', () => {
  assert.equal(render(Message, {}, 'Hi'), '<div data-slot="message" data-align="start">Hi</div>');
  assert.equal(
    render(MessageBubble, { className: 'app' }, 'Hi'),
    '<div data-slot="message-bubble" data-tone="neutral" data-size="md" class="app">Hi</div>',
  );
  assert.match(
    render(MessageBubble, { current: true }, 'Hi'),
    /data-current="" aria-current="true"/,
  );
});

test("Tabs: the list, each tab and the indicator carry the root's look, for tabs inside tabs", () => {
  const tabs = (props) =>
    render(
      Tabs,
      { defaultValue: 'a', ...props },
      h(TabsList, { 'aria-label': 'Sections' }, h(TabsTab, { value: 'a' }, 'A')),
    );

  const segmented = tabs({});
  const line = tabs({ variant: 'line', size: 'sm' });

  assert.equal(attributesOf(segmented, 'tabs-list')['data-variant'], 'segmented');
  assert.equal(attributesOf(segmented, 'tabs-indicator')['data-variant'], 'segmented');
  assert.equal(attributesOf(segmented, 'tabs-tab')['data-variant'], 'segmented');
  assert.equal(attributesOf(segmented, 'tabs-tab')['data-size'], 'md');
  assert.equal(attributesOf(line, 'tabs-tab')['data-variant'], 'line');
  assert.equal(attributesOf(line, 'tabs-tab')['data-size'], 'sm');
  assert.doesNotMatch(segmented, / class=/);
});

test('No moved component draws its look from a recipe, a class merge or a cached look', async () => {
  const moved = [
    'accordion',
    'collapsible',
    'message',
    'scroll-area',
    'scroll-fade',
    'tabs',
    'tree',
  ];

  const theme = await readFile(join(src, 'styles/theme.css'), 'utf8');

  for (const name of moved) {
    assert.ok(theme.includes(`../components/${name}/${name}.css`), `theme.css imports ${name}.css`);

    for (const file of await sources(join(src, 'components', name))) {
      const code = await readFile(file, 'utf8');

      assert.doesNotMatch(code, /from '#\/utils\/(tv|variant-cache)\.js'|\.styles\.js'/, file);

      // Collapsible keeps `group` on its trigger, the marker an app's `group-data-open:` reads.
      if (!file.endsWith('collapsible.tsx')) {
        assert.doesNotMatch(code, /mergeClass|\bcn\(/, file);
      }
    }
  }
});
