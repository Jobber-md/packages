import assert from 'node:assert/strict';
import { test } from 'node:test';

import { present } from '@ui-sdk/core/renderer';
import { checkServer, partAttrs, partState } from '@ui-sdk/core/testing';

import { sidebar, sidebarNav } from '../dist/components/sidebar/sidebar.primitive.js';

test('left as it is, the sidebar is the icon strip on a tablet and open above', () => {
  const desktop = sidebar({});
  const tablet = sidebar({ tablet: true });

  try {
    assert.equal(partState(desktop.part('root', {})).collapsed, false);
    assert.equal(partAttrs(desktop.part('trigger', {}))['aria-expanded'], 'true');
    assert.equal(partState(tablet.part('root', {})).collapsed, true);
    assert.equal(partAttrs(tablet.part('trigger', {}))['aria-expanded'], 'false');
  } finally {
    desktop.destroy();
    tablet.destroy();
  }
});

test('on a phone the trigger opens and closes the drawer, each change with why', () => {
  const changes = [];
  const phone = sidebar({
    mobile: true,
    onDrawerOpenChange: (open, details) => changes.push({ open, reason: details.reason }),
  });

  try {
    assert.equal(partAttrs(phone.part('trigger', {}))['aria-expanded'], 'false');
    phone.api.toggle({ reason: 'trigger-press' });
    assert.equal(phone.api.isDrawerOpen(), true);
    assert.equal(partAttrs(phone.part('trigger', {}))['aria-expanded'], 'true');
    assert.equal(phone.api.setDrawerOpen(false, { reason: 'item-press' }), true);
    assert.equal(phone.api.setDrawerOpen(false), false);
    assert.deepEqual(changes, [
      { open: true, reason: 'trigger-press' },
      { open: false, reason: 'item-press' },
    ]);

    // A phone has no icon strip.
    assert.equal(phone.api.setCollapsed(true), false);
  } finally {
    phone.destroy();
  }
});

test('a wider screen has no drawer to open', () => {
  const desktop = sidebar({});

  try {
    assert.equal(desktop.api.setDrawerOpen(true), false);
    assert.equal(desktop.api.isDrawerOpen(), false);
  } finally {
    desktop.destroy();
  }
});

test('the drawer follows the page that holds it', () => {
  const phone = sidebar({ mobile: true, drawerOpen: false });

  try {
    phone.setOptions({ mobile: true, drawerOpen: true });
    assert.equal(phone.api.isDrawerOpen(), true);
  } finally {
    phone.destroy();
  }
});

test('it renders on the server without the browser', () => {
  const html = checkServer(sidebar, {}, '<root as="nav"></root><trigger as="button"></trigger>');

  assert.match(html, /aria-expanded="true"/);
});

test("the menu's server HTML has one tab stop, on the current page's item", () => {
  const html = checkServer(
    sidebarNav,
    { current: '/campaigns' },
    '<root as="ul"><item as="a" value="/">Overview</item><item as="a" value="/campaigns">Campaigns</item></root>',
  );

  assert.match(html, /tabindex="-1"[^>]*>Overview</);
  assert.match(html, /tabindex="0"[^>]*>Campaigns</);
});

test("an item that hydrates in a later Suspense boundary keeps the server's tab stop until it settles", () => {
  const nav = sidebarNav({ current: '/campaigns' });

  try {
    const overview = nav.part('item', { value: '/' });
    const campaigns = nav.part('item', { value: '/campaigns' });

    // What the roving focus does once the first boundary's items bind: the stop goes to an item
    // that is there, while the current page's is still to come.
    overview.store.set({ focused: '/' });

    assert.equal(partAttrs(campaigns).tabindex, '0');
    assert.equal(partAttrs(overview).tabindex, '-1');

    nav.api.settle();

    assert.equal(partAttrs(overview).tabindex, '0');
    assert.equal(partAttrs(campaigns).tabindex, '-1');
  } finally {
    nav.destroy();
  }
});

/** The menu with a list of sub-items, as SidebarMenuSub renders it: the open list's, then the flyout's. */
function library(nav, { open }) {
  nav.part('item', { value: 'home' });
  nav.part('item', { value: 'library', branch: true });

  // A closed list isn't in the page; the flyout always is.
  if (open) {
    nav.part('item', { value: 'topics', page: 'topics', parent: 'library', place: 'panel' });
  }

  nav.part('item', {
    value: 'flyout:library',
    page: 'library',
    parent: 'library',
    place: 'flyout',
  });
  nav.part('item', { value: 'flyout:topics', page: 'topics', parent: 'library', place: 'flyout' });
}

test("the indicator stands on the current page's item, and on its parent while it is hidden", () => {
  const cases = [
    { options: { current: 'home' }, open: true, on: 'home' },
    { options: { current: 'library' }, open: true, on: 'library' },
    { options: { current: 'topics', expanded: ['library'] }, open: true, on: 'topics' },
    { options: { current: 'topics', expanded: [] }, open: false, on: 'library' },
    // The icon strip, where the list stays in the page, folded away.
    {
      options: { current: 'topics', expanded: ['library'], tablet: true },
      open: true,
      on: 'library',
    },
    // The phone's drawer, where every list is open.
    { options: { current: 'topics', drawer: true }, open: true, on: 'topics' },
    { options: { current: 'elsewhere' }, open: true, on: null },
    { options: {}, open: true, on: null },
  ];

  for (const { options, open, on } of cases) {
    const nav = sidebarNav(options);

    try {
      library(nav, { open });
      assert.equal(nav.api.indicated(), on, JSON.stringify(options));
    } finally {
      nav.destroy();
    }
  }
});

/** Whether the library's list is in the page, in the state React renders. */
function listShows(nav, state = nav.get()) {
  const list = nav.part('panel', { value: 'library' });

  return nav.view(state, () => present(list, list.props, state));
}

test('a list closed by a controlled `expanded` stays in the page until it has animated out', () => {
  const nav = sidebarNav({ expanded: ['library'] });

  try {
    assert.equal(listShows(nav), true);

    // React renders the new `expanded` first, and hands it to the store once it has committed.
    assert.equal(listShows(nav, nav.preview({ expanded: [] })), true, 'rendered');

    nav.setOptions({ expanded: [] });
    assert.deepEqual(nav.get().exiting, ['library']);
    assert.equal(listShows(nav), true, 'animating out');

    // Opened again before it has left.
    assert.equal(listShows(nav, nav.preview({ expanded: ['library'] })), true);
    nav.setOptions({ expanded: ['library'] });
    assert.deepEqual(nav.get().exiting, []);

    nav.setOptions({ expanded: [] });
    nav.api.exited('library');
    assert.equal(listShows(nav), false, 'left');
  } finally {
    nav.destroy();
  }
});

test('a list the menu closes itself stays in the page until it has animated out', () => {
  const nav = sidebarNav({ defaultExpanded: ['library'] });

  try {
    nav.api.toggle('library');
    assert.equal(listShows(nav), true, 'animating out');

    nav.api.exited('library');
    assert.equal(listShows(nav), false, 'left');
  } finally {
    nav.destroy();
  }
});
