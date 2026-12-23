import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import * as avatar from '../dist/components/avatar/avatar.js';
import { Badge } from '../dist/components/badge/badge.js';
import * as card from '../dist/components/card/card.js';
import { Chip, ChipGroup } from '../dist/components/chip/chip.js';
import { IconTile } from '../dist/components/icon-tile/icon-tile.js';
import { Menu, MenuTrigger } from '../dist/components/menu/menu.js';
import * as message from '../dist/components/message/message.js';
import { ProgressRing } from '../dist/components/progress-ring/progress-ring.js';
import * as rowList from '../dist/components/row-list/row-list.js';
import { SidebarBrand } from '../dist/components/sidebar/sidebar.js';
import { Sortable, SortableItem } from '../dist/components/sortable/sortable.js';
import { Status, StatusIndicator } from '../dist/components/status/status.js';
import { TableRow } from '../dist/components/table/table.js';
import { Toolbar, ToolbarButton } from '../dist/components/toolbar/toolbar.js';
import { Tooltip, TooltipContent, TooltipTrigger } from '../dist/components/tooltip/tooltip.js';

/*
 * A part of ours on another's ui-sdk part takes a slot of its own through the element it
 * renders (sdk/with-slot.ts), which ui-sdk doesn't promise: these hold it on the server's HTML.
 * In the browser, a click, a tooltip and a toolbar's arrow keys were checked by hand on
 * 0.1.0-beta.25.
 */

const slots = (html) => [...html.matchAll(/data-slot="([^"]+)"/g)].map((match) => match[1]);

test("a Chip keeps its slot through the caller's render function", () => {
  const html = renderToStaticMarkup(
    h(Chip, { value: 'open', render: (props) => h('button', { ...props, title: 'Open' }) }, 'Open'),
  );

  assert.match(html, /^<button [^>]*title="Open"/);
  assert.match(html, /data-slot="chip"/);
  assert.ok(!slots(html).includes('toggle'));
});

test('a Chip inside a TooltipTrigger and a ToolbarButton: the inner part wins', () => {
  const tooltip = renderToStaticMarkup(
    h(
      Tooltip,
      null,
      h(TooltipTrigger, { render: h(Chip, { value: 'open' }) }, 'Open'),
      h(TooltipContent, null, 'Open ones'),
    ),
  );
  const toolbar = renderToStaticMarkup(
    h(
      Toolbar,
      { 'aria-label': 'Filters' },
      h(ToolbarButton, { render: h(Chip, { value: 'open' }) }, 'Open'),
    ),
  );

  assert.match(tooltip, /<button [^>]*data-slot="chip"/);
  assert.match(toolbar, /<button [^>]*data-slot="chip"/);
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

test('a SidebarBrand inside a MenuTrigger: the inner part wins', () => {
  const html = renderToStaticMarkup(
    h(
      Menu,
      null,
      h(MenuTrigger, { render: h(SidebarBrand, { mark: 'A', render: h('button') }, 'Acme') }),
    ),
  );

  assert.match(html, /<button [^>]*data-slot="sidebar-brand"/);
  assert.match(html, /<button [^>]*aria-haspopup="menu"/);
  assert.ok(!slots(html).includes('menu-trigger'));
});

/** The parts another part may draw, by the slot each keeps. */
const drawn = {
  avatar: avatar.Avatar,
  'avatar-fallback': avatar.AvatarFallback,
  'avatar-group': avatar.AvatarGroup,
  'avatar-group-count': avatar.AvatarGroupCount,
  badge: Badge,
  card: card.Card,
  'card-action': card.CardAction,
  'card-content': card.CardContent,
  'card-count': card.CardCount,
  'card-description': card.CardDescription,
  'card-footer': card.CardFooter,
  'card-header': card.CardHeader,
  'card-title': card.CardTitle,
  'icon-tile': IconTile,
  message: message.Message,
  'message-bubble': message.MessageBubble,
  'message-footer': message.MessageFooter,
  'message-header': message.MessageHeader,
  'progress-ring': ProgressRing,
  row: rowList.Row,
  'row-body': rowList.RowBody,
  'row-end': rowList.RowEnd,
  'row-list': rowList.RowList,
  'row-media': rowList.RowMedia,
  'row-meta': rowList.RowMeta,
  'row-title': rowList.RowTitle,
  status: Status,
  'status-indicator': StatusIndicator,
  'table-row': TableRow,
};

test("a part drawn by a trigger keeps its slot and takes the trigger's behaviour", () => {
  for (const [slot, Part] of Object.entries(drawn)) {
    const html = renderToStaticMarkup(
      h(Menu, null, h(MenuTrigger, { render: h(Part, { value: 40 }) })),
    );

    assert.match(html, new RegExp(`^<[a-z0-9]+ (?=[^>]*data-slot="${slot}")[^>]*aria-haspopup`));
    assert.ok(!slots(html).includes('menu-trigger'), slot);
  }
});

test('a Row drawn by a SortableItem keeps its slot, and the mark its states go by', () => {
  const html = renderToStaticMarkup(
    h(
      Sortable,
      { value: { list: ['a'] } },
      h(SortableItem, { value: 'a', render: h(rowList.Row) }, 'A'),
    ),
  );

  assert.match(html, /<li (?=[^>]*data-slot="row")[^>]*data-sortable-item=""/);
});
