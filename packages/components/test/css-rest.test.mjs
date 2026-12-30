import assert from 'node:assert/strict';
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
import { Menu, MenuTrigger } from '../dist/components/menu/menu.js';
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from '../dist/components/toolbar/toolbar.js';

/*
 * What the app's CSS reads on these parts: their axes reach the element as `data-*` when given, a
 * className is the app's alone, and a part drawn on another component's ui-sdk part takes a slot of
 * its own.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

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

test('Carousel: the layout and the variant given, on the root; the parts take no class', () => {
  const html = render(
    Carousel,
    { 'aria-label': 'Featured products' },
    h(CarouselViewport, null, h(CarouselContent)),
  );

  assert.doesNotMatch(html, /data-(layout|variant)=/);
  assert.doesNotMatch(html, /class=/);
  assert.match(
    render(Carousel, { 'aria-label': 'Photos', layout: 'overlay', variant: 'scale' }),
    /data-layout="overlay"[^>]*data-variant="scale"|data-variant="scale"[^>]*data-layout="overlay"/,
  );
});
