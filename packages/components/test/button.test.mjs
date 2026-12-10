import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Button } from '../dist/components/button/button.js';
import { IconButton } from '../dist/components/icon-button/icon-button.js';

const render = (props, children = 'Save') =>
  renderToStaticMarkup(createElement(Button, props, children));

test('`loading` puts it in the pending state a press promise gives', () => {
  const html = render({ loading: true });

  assert.match(html, /aria-busy="true"/);
  assert.match(html, /data-pending=""/);
  // Presses do nothing meanwhile, and a screen reader hears so; focus stays, no native disabled.
  assert.match(html, /aria-disabled="true"/);
  assert.doesNotMatch(html, / disabled=""/);
  assert.match(html, /data-slot="spinner"/);
});

test('without `loading` it is not pending', () => {
  const html = render({});

  assert.doesNotMatch(html, / aria-busy=| data-pending=| aria-disabled=|data-slot="spinner"/);
});

test('`loading` on a disabled button keeps it disabled and busy', () => {
  const html = render({ loading: true, disabled: true });

  assert.match(html, / disabled=""/);
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /data-pending=""/);
});

test('what reads the state sees it pending while `loading`', () => {
  const read = (state) => (state.pending ? 'waiting' : 'idle');

  const loading = render({ loading: true, className: read }, read);
  const idle = render({ className: read }, read);

  assert.match(loading, / class="waiting"/);
  assert.match(loading, />waiting</);
  assert.match(idle, / class="idle"/);
  assert.match(idle, />idle</);
});

test('`spinner={false}` leaves the wait to the children', () => {
  assert.doesNotMatch(render({ loading: true, spinner: false }), /data-slot="spinner"/);
});

/*
 * The look is CSS (button.css, icon-button.css) keyed on the element's attributes: the variant,
 * tone and size always reach it, defaults too, and a className is the app's alone.
 */
test('the look reaches the element as data-*, with its defaults, and no class of the kit', () => {
  const html = render({});

  assert.match(html, / data-variant="solid"/);
  assert.match(html, / data-tone="primary"/);
  assert.match(html, / data-size="md"/);
  assert.doesNotMatch(html, / class=/);
});

test('a className reaches the element as it is, and any tone goes', () => {
  const html = render({ variant: 'ghost', tone: 'brand', size: 'sm', className: 'w-full' });

  assert.match(html, / class="w-full"/);
  assert.match(html, / data-variant="ghost"/);
  assert.match(html, / data-tone="brand"/);
  assert.match(html, / data-size="sm"/);
});

test("IconButton: ghost, neutral, md and a text button's corners by default", () => {
  const html = renderToStaticMarkup(createElement(IconButton, { 'aria-label': 'Close' }, 'x'));

  assert.match(html, / data-slot="icon-button"/);
  assert.match(html, / data-variant="ghost"/);
  assert.match(html, / data-tone="neutral"/);
  assert.match(html, / data-size="md"/);
  assert.match(html, / data-rounded="md"/);
  assert.doesNotMatch(html, / class=/);
});
