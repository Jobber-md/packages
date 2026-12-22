import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogTitle,
} from '../dist/components/alert-dialog/alert-dialog.js';
import {
  Carousel,
  CarouselContent,
  CarouselViewport,
} from '../dist/components/carousel/carousel.js';
import { CopyButton } from '../dist/components/copy-button/copy-button.js';
import { Menu, MenuTrigger } from '../dist/components/menu/menu.js';
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from '../dist/components/toolbar/toolbar.js';
import { compileCss } from './tailwind.mjs';

/*
 * The last components whose looks moved from recipes to CSS (toolbar.css, sidebar.css, chart.css
 * …): their axes reach the element as `data-*`, defaults too, a className is the app's alone, and
 * a part drawn on another component's ui-sdk part takes a slot of its own.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

const root = new URL('..', import.meta.url).pathname;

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
  'copy-button',
  'carousel',
  'image-viewer',
  'image-cropper',
  'audio-player',
  'color-picker',
];

/** The theme compiled as an app gets it. */
async function compiled() {
  const css = `@import 'tailwindcss';\n${await readFile(`${root}src/styles/styles.css`, 'utf8')}`;
  const compiler = await compileCss(css, `${root}src/styles`);

  return compiler.build([]);
}

test('styles.css imports each moved component, and nothing of theirs builds a class', async () => {
  const theme = await readFile(`${root}src/styles/styles.css`, 'utf8');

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
    'copy-button',
    'alert-dialog-cancel',
    'alert-dialog-action',
    'carousel',
    'carousel-previous',
    'carousel-indicator',
    'image-viewer-trigger',
    'image-viewer-content',
    'image-cropper',
    'audio-player',
    'audio-player-play',
    'color-picker',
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

test('CopyButton: its look on its own slot when given; its icon the CSS’s, or the children', () => {
  const html = render(CopyButton, { text: 'ana@example.com', className: 'app' });

  assert.match(html, /data-slot="copy-button"/);
  assert.doesNotMatch(html, /data-(variant|tone|size|rounded)=/);
  assert.match(html, /<span data-slot="copy-button-icon" aria-hidden="true"><\/span>/);
  assert.match(html, /class="app"/);
  assert.match(
    render(CopyButton, { text: 'x', variant: 'outline', rounded: 'full' }),
    /data-variant="outline"[^>]*data-rounded="full"|data-rounded="full"[^>]*data-variant="outline"/,
  );
  assert.match(
    render(CopyButton, { text: 'x' }, ({ copied }) => (copied ? 'Copied' : 'Copy it')),
    />Copy it<\/button>/,
  );
});

test('AlertDialog: Cancel and the action are slots of their own, with a tone only when given', () => {
  const html = render(
    AlertDialog,
    { defaultOpen: true },
    h(
      AlertDialogContent,
      null,
      h(AlertDialogTitle, null, 'Void this attempt?'),
      h(
        AlertDialogFooter,
        null,
        h(AlertDialogCancel),
        h(AlertDialogAction, { tone: 'danger' }, 'Void'),
      ),
    ),
  );

  assert.match(html, /data-slot="alert-dialog-cancel"/);
  assert.match(html, /data-slot="alert-dialog-action"/);
  assert.doesNotMatch(html, /data-(variant|size)=/);
  assert.deepEqual(html.match(/data-tone="\w+"/g), ['data-tone="danger"']);
  assert.doesNotMatch(html, /class=/);
});

test('Carousel: below and no effect by default, on the root; the parts take no class', () => {
  const html = render(
    Carousel,
    { 'aria-label': 'Featured products' },
    h(CarouselViewport, null, h(CarouselContent)),
  );

  assert.match(html, /data-controls="below"/);
  assert.match(html, /data-effect="none"/);
  assert.doesNotMatch(html, /class=/);
  assert.match(
    render(Carousel, { 'aria-label': 'Photos', controls: 'overlay', effect: 'scale' }),
    /data-controls="overlay"[^>]*data-effect="scale"|data-effect="scale"[^>]*data-controls="overlay"/,
  );
});
