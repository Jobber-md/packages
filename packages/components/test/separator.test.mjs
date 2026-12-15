import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Separator } from '../dist/components/separator/index.js';

test('it is a span, valid in a paragraph, and still a separator', () => {
  const html = renderToStaticMarkup(h(Separator, { orientation: 'vertical' }));

  assert.match(html, /^<span /);
  assert.match(html, / role="separator"/);
  assert.match(html, / aria-orientation="vertical"/);
});

test('`render` takes another element, and an explicit undefined keeps the span', () => {
  assert.match(renderToStaticMarkup(h(Separator, { render: h('li') })), /^<li /);
  assert.match(renderToStaticMarkup(h(Separator, { render: undefined })), /^<span /);
});
