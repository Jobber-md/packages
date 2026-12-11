import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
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
  'copy-button',
  'carousel',
  'image-viewer',
  'image-cropper',
  'audio-player',
  'color-picker',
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

test('CopyButton: an icon button ghost, neutral, sm and md-cornered by default, on its own slot', () => {
  const html = render(CopyButton, { text: 'ana@example.com', className: 'app' });

  assert.match(html, /data-slot="copy-button"/);
  assert.match(html, /data-variant="ghost"/);
  assert.match(html, /data-tone="neutral"/);
  assert.match(html, /data-size="sm"/);
  assert.match(html, /data-rounded="md"/);
  assert.match(html, /class="app"/);
  assert.match(
    render(CopyButton, { text: 'x', variant: 'outline', rounded: 'full' }),
    /data-variant="outline"[^>]*data-rounded="full"|data-rounded="full"[^>]*data-variant="outline"/,
  );
});

test("AlertDialog: Cancel and the action are a button's look under slots of their own", () => {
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
  assert.match(
    html,
    /data-variant="outline" data-tone="neutral"|data-tone="neutral"[^>]*data-variant="outline"/,
  );
  assert.match(html, /data-tone="danger"/);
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
