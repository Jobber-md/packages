import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Button } from '../dist/components/button/button.js';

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

  assert.match(loading, / waiting"/);
  assert.match(loading, />waiting</);
  assert.match(idle, / idle"/);
  assert.match(idle, />idle</);
});

test('`spinner={false}` leaves the wait to the children', () => {
  assert.doesNotMatch(render({ loading: true, spinner: false }), /data-slot="spinner"/);
});
