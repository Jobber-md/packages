import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Menu, MenuCheckboxItem, MenuContent } from '../dist/components/menu/index.js';

/** An open menu with these items: ui-sdk draws an open popup on the server too. */
const render = (...items) =>
  renderToStaticMarkup(h(Menu, { defaultOpen: true }, h(MenuContent, {}, ...items)));

test('checkbox items without a `value` keep a state each', () => {
  const html = render(
    h(MenuCheckboxItem, { key: 'a', defaultChecked: true }, 'Archived'),
    h(MenuCheckboxItem, { key: 'b' }, 'Drafts'),
  );

  const states = [...html.matchAll(/role="menuitemcheckbox"[^>]*aria-checked="(\w+)"/g)];

  assert.deepEqual(
    states.map((match) => match[1]),
    ['true', 'false'],
    html,
  );
});
