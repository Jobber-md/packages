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

  assert.match(loading, / class="waiting"/);
  assert.match(loading, />waiting</);
  assert.match(idle, / class="idle"/);
  assert.match(idle, />idle</);
});

test('children of a function lay out the wait themselves, with no spinner', () => {
  assert.doesNotMatch(
    render({ loading: true }, (state) => (state.pending ? 'Saving' : 'Save')),
    /data-slot="spinner"/,
  );
});

/*
 * The look is CSS keyed on the element's attributes: the variant, tone and size reach it as they
 * are given, a className is the app's alone, and what isn't given is the CSS's to say.
 */
test('a button given no look says none: no data-*, and no class of the kit', () => {
  const html = render({});

  assert.match(html, / data-slot="button"/);
  assert.doesNotMatch(html, / data-(variant|tone|size|rounded)=/);
  assert.doesNotMatch(html, / class=/);
});

test('a className reaches the element as it is, and any tone goes', () => {
  const html = render({ variant: 'ghost', tone: 'brand', size: 'sm', className: 'w-full' });

  assert.match(html, / class="w-full"/);
  assert.match(html, / data-variant="ghost"/);
  assert.match(html, / data-tone="brand"/);
  assert.match(html, / data-size="sm"/);
});

test('an icon Button is a Button, `rounded` on the element', () => {
  const html = render({ 'aria-label': 'Close', rounded: 'full' }, createElement('svg'));

  assert.match(html, / data-slot="button"/);
  assert.match(html, / aria-label="Close"/);
  assert.match(html, / data-rounded="full"/);
});
