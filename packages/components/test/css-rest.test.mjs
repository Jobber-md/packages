import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Menu, MenuTrigger } from '../dist/components/menu/menu.js';
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from '../dist/components/toolbar/toolbar.js';

/*
 * The last components whose looks moved from recipes to CSS (toolbar.css, sidebar.css, chart.css
 * …): their axes reach the element as `data-*`, defaults too, a className is the app's alone, and
 * a part drawn on another component's ui-sdk part takes a slot of its own.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

const root = new URL('..', import.meta.url).pathname;

const require = createRequire(`${root}package.json`);

const tailwind = require('@tailwindcss/node');

/** The components this move covers, each with its own `<name>.css`. */
const moved = [
  'toolbar',
  'chart',
  'chart-bar',
  'chart-column',
  'chart-line',
  'diagram',
  'action-bar',
  'sortable',
  'form',
  'sidebar',
];

/** The theme compiled as an app gets it. */
async function compiled() {
  const css = `@import 'tailwindcss';\n${(await readFile(`${root}src/styles/theme.css`, 'utf8')).replace(/^@source .*$/gm, '')}`;
  const compiler = await tailwind.compile(css, { base: `${root}src/styles`, onDependency() {} });

  return compiler.build([]);
}

test('the theme imports each moved component, and nothing of theirs builds a class', async () => {
  const theme = await readFile(`${root}src/styles/theme.css`, 'utf8');

  for (const name of moved) {
    assert.ok(theme.includes(`@import '../components/${name}/${name}.css';`), name);

    const dir = `${root}src/components/${name}`;
    const files = (await readdir(dir)).filter((file) => /\.tsx?$/.test(file));

    assert.ok(!files.includes(`${name}.styles.ts`), `${name}.styles.ts is left`);

    for (const file of files) {
      const source = await readFile(join(dir, file), 'utf8');

      assert.doesNotMatch(source, /\b(mergeClass|cn|tv|variantCache)\(/, `${name}/${file}`);
      assert.doesNotMatch(source, /\.styles\.js'/, `${name}/${file}`);
    }
  }
});

test('the theme draws the moved parts by their slots', async () => {
  const css = await compiled();

  for (const slot of [
    'toolbar',
    'toolbar-button',
    'toolbar-separator',
    'toolbar-input',
    'chart-points',
    'chart-point',
    'chart-tooltip-content',
    'chart-bar',
    'chart-line-path',
    'diagram-surface',
    'diagram-controls',
    'diagram-node-toolbar',
    'diagram-edge-drawing',
    'action-bar',
    'sortable-item',
    'sortable-handle',
    'form',
    'sidebar',
    'sidebar-nav-item',
  ]) {
    assert.ok(new RegExp(`\\[data-slot=['"]?${slot}['"]?\\]`).test(css), `${slot} has no rule`);
  }
});

test("Toolbar: ui-sdk's slots, no class of the kit, a className as it is", () => {
  const html = render(
    Toolbar,
    { 'aria-label': 'Format', className: 'app' },
    h(ToolbarButton, null, 'Bold'),
    h(ToolbarSeparator),
    h(ToolbarGroup, null, h(ToolbarButton, null, 'Left')),
  );

  assert.match(html, /^<div(?=[^>]*data-slot="toolbar")(?=[^>]*class="app")/);
  assert.match(html, /data-slot="toolbar-button"/);
  assert.match(html, /data-slot="toolbar-separator"/);
  assert.equal(html.match(/class=/g)?.length, 1);
});

test("ToolbarButton drawn as a trigger: the trigger's slot, and the mark that keeps the toolbar's look", () => {
  const html = render(
    Toolbar,
    { 'aria-label': 'Format' },
    h(Menu, null, h(ToolbarButton, { render: h(MenuTrigger) }, 'Insert')),
  );

  assert.match(html, /<button(?=[^>]*data-slot="menu-trigger")(?=[^>]*data-toolbar-button="")/);
});
