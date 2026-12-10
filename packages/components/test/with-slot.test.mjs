import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Chip, ChipGroup } from '../dist/components/chip/chip.js';
import { IconButton } from '../dist/components/icon-button/icon-button.js';
import { Toolbar, ToolbarButton } from '../dist/components/toolbar/toolbar.js';
import { Tooltip, TooltipContent, TooltipTrigger } from '../dist/components/tooltip/tooltip.js';

/*
 * A part of ours on another's ui-sdk part takes a slot of its own through the element it
 * renders (sdk/with-slot.ts), which ui-sdk doesn't promise: these hold it on the server's HTML.
 * In the browser, a click, a tooltip and a toolbar's arrow keys were checked by hand on
 * 0.1.0-beta.25.
 */

const slots = (html) => [...html.matchAll(/data-slot="([^"]+)"/g)].map((match) => match[1]);

test("IconButton is `icon-button`, not ui-sdk's `button`", () => {
  const html = renderToStaticMarkup(h(IconButton, { 'aria-label': 'Close' }, 'x'));

  assert.match(html, /^<button [^>]*data-slot="icon-button"/);
  assert.match(html, / type="button"/);
  assert.ok(!slots(html).includes('button'));
});

test("IconButton keeps its slot on the caller's element and through a render function", () => {
  const link = renderToStaticMarkup(
    h(IconButton, { 'aria-label': 'Docs', render: h('a', { href: '/docs' }) }, 'd'),
  );
  const fn = renderToStaticMarkup(
    h(
      IconButton,
      { 'aria-label': 'Docs', render: (props) => h('a', { ...props, href: '/docs' }) },
      'd',
    ),
  );

  for (const html of [link, fn]) {
    assert.match(html, /^<a [^>]*href="\/docs"/);
    assert.match(html, /data-slot="icon-button"/);
  }
});

test('IconButton inside a TooltipTrigger and a ToolbarButton: the inner part wins', () => {
  const tooltip = renderToStaticMarkup(
    h(
      Tooltip,
      null,
      h(TooltipTrigger, { render: h(IconButton, { 'aria-label': 'Undo' }) }, 'u'),
      h(TooltipContent, null, 'Undo'),
    ),
  );
  const toolbar = renderToStaticMarkup(
    h(
      Toolbar,
      { 'aria-label': 'Format' },
      h(ToolbarButton, { render: h(IconButton, { 'aria-label': 'Bold' }) }, 'b'),
    ),
  );

  assert.match(tooltip, /<button [^>]*data-slot="icon-button"/);
  assert.match(toolbar, /<button [^>]*data-slot="icon-button"/);
  assert.ok(!slots(toolbar).includes('toolbar-button'));
});

test("a ChipGroup and its chips are `chip-group` and `chip`, not a toggle group's", () => {
  const html = renderToStaticMarkup(
    h(
      ChipGroup,
      { 'aria-label': 'Status' },
      h(Chip, { value: 'open' }, 'Open'),
      h(Chip, { value: 'closed' }, 'Closed'),
    ),
  );

  assert.deepEqual(
    slots(html).filter((slot) => slot.startsWith('chip') || slot.startsWith('toggle')),
    ['chip-group', 'chip', 'chip'],
  );
});
