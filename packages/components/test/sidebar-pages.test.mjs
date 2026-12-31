import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { partAttrs } from '@ui-sdk/core/testing';
import { createElement as h, Suspense } from 'react';
import { renderToString } from 'react-dom/server';

import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarPage,
  SidebarProvider,
  SidebarSection,
  SidebarSections,
  SidebarSectionsSkeleton,
} from '../dist/components/sidebar/index.js';
import { sidebarPreference } from '../dist/components/sidebar/sidebar.preference.js';
import { sidebar, sidebarNav } from '../dist/components/sidebar/sidebar.primitive.js';

const link = (href) => h('a', { href });

const page = (value) => h(SidebarPage, { key: value, value, render: link(`/${value}`) }, value);

const section = (value, label, pages = []) =>
  h(
    SidebarSection,
    { key: value, value, label, icon: `${label} icon`, render: link(`/${value}`) },
    ...pages.map(page),
  );

/** An app's menu: a section that is a page, one of two pages, keyed as its first is, and one of one. */
const sections = [
  section('home', 'Home'),
  section('people', 'Team', ['people', 'roles']),
  section('billing', 'Billing', ['invoices']),
];

function render(current, { children = sections, sidebarProps, sectionsProps } = {}) {
  return renderToString(
    h(
      SidebarProvider,
      { collapsible: 'pages', side: 'end' },
      h(
        Sidebar,
        { 'aria-label': 'Main', ...sidebarProps },
        h(SidebarHeader, null, h('button', { id: 'search' }, 'Search')),
        h(SidebarSections, { current, ...sectionsProps }, children),
        h(SidebarFooter, null, h('button', { id: 'reader' }, 'Reader')),
      ),
    ),
  );
}

const count = (html, pattern) => [...html.matchAll(pattern)].length;

/** The element of a slot that holds the text, from its tag to the first one that closes it. */
const tags = (html, slot) =>
  [...html.matchAll(new RegExp(`<[a-z]+ [^>]*data-slot="${slot}"[^>]*>`, 'g'))].map(([tag]) => tag);

test('the rail and the columns are navigations of their own, in an element that is none', () => {
  const html = render('roles');

  assert.match(html, /<div [^>]*data-collapsible="pages"[^>]*data-slot="sidebar"/);
  assert.match(tags(html, 'sidebar-sections')[0], /^<nav [^>]*aria-label="Main"/);
  assert.doesNotMatch(tags(html, 'sidebar')[0], /aria-label/);

  const columns = tags(html, 'sidebar-pages');
  const titles = tags(html, 'sidebar-pages-title').map((tag) => tag.match(/id="([^"]+)"/)[1]);

  assert.equal(columns.length, 3);
  columns.forEach((tag, index) => {
    assert.match(tag, /^<nav /);
    assert.ok(tag.includes(`aria-labelledby="${titles[index]}"`));
  });
});

test("the app's own buttons are drawn once, in the rail", () => {
  const html = render('roles');

  assert.equal(count(html, /id="search"/g), 1);
  assert.equal(count(html, /id="reader"/g), 1);
  assert.ok(html.indexOf('id="reader"') < html.indexOf('data-slot="sidebar-pages"'));
});

test("the server's HTML marks the current page and its section, with a Tab stop in each", () => {
  const html = render('roles');
  const items = tags(html, 'sidebar-page-item');

  assert.equal(count(html, /data-slot="sidebar-section-current"/g), 1);
  assert.match(html, /aria-label="Team"[^>]*>Team icon<\/a><span hidden=""/);
  assert.equal(count(html, /aria-current="page"/g), 1);
  assert.match(items[1], /href="\/roles"[^>]*tabindex="0"[^>]*aria-current="page"/);
  assert.equal(items.filter((tag) => tag.includes('tabindex="0"')).length, 1);
  assert.equal(
    tags(html, 'sidebar-section-item').filter((tag) => tag.includes('tabindex="0"')).length,
    1,
  );
});

test('the button that shows the pages stands under the sections, over the footer', () => {
  const html = render('roles');
  const show = html.indexOf('data-slot="sidebar-pages-show"');

  assert.ok(html.lastIndexOf('data-slot="sidebar-section"') < show);
  assert.ok(show < html.indexOf('data-slot="sidebar-footer"'));
});

test('a section that is the page is the current page itself', () => {
  const html = render('home');

  assert.match(tags(html, 'sidebar-section-item')[0], /aria-current="page"/);
  assert.equal(count(html, /data-slot="sidebar-section-current"/g), 0);
});

test("the two buttons say what the app's language does", () => {
  const html = render('roles', { sectionsProps: { hideLabel: 'Ascunde', showLabel: 'Arată' } });

  assert.match(tags(html, 'sidebar-pages-hide')[0], /aria-label="Ascunde"/);
  assert.match(tags(html, 'sidebar-pages-show')[0], /aria-label="Arată"/);
});

/** Sections that never come. */
function Later() {
  throw new Promise(() => {});
}

const waiting = (skeleton) =>
  render('roles', {
    children: h(Suspense, { fallback: h(SidebarSectionsSkeleton, skeleton) }, h(Later)),
  });

test("the sections' stand-in keeps the column's room only where the app says there is one", () => {
  const both = waiting({ rail: 'icons', pages: 'lines' });

  assert.match(tags(both, 'sidebar-pages')[0], /^<div [^>]*aria-hidden="true"[^>]*data-pending/);
  assert.match(tags(both, 'sidebar-sections-skeleton')[0], /^<li aria-hidden="true"/);
  assert.equal(count(both, /icons/g), 1);
  assert.equal(count(both, /lines/g), 1);
  assert.equal(tags(waiting({ rail: 'icons' }), 'sidebar-pages').length, 0);
});

test('the sections outside a two-part sidebar are refused with what they need', () => {
  assert.throws(
    () =>
      renderToString(
        h(SidebarProvider, null, h(Sidebar, null, h(SidebarSections, null, sections))),
      ),
    /collapsible="pages"/,
  );
});

/** The sidebar's state with the pages of the menu above in it. */
function menu(current, options) {
  const instance = sidebar({ pages: true, ...options });

  for (const [of, value] of [
    ['people', 'people'],
    ['people', 'roles'],
    ['billing', 'invoices'],
  ]) {
    instance.api.place({ section: of, value });
  }

  instance.api.visit(current);

  return instance;
}

test('only a section with a column has something to hide', () => {
  const cases = [
    { current: 'roles', hides: true },
    { current: 'invoices', hides: false },
    { current: 'home', hides: false },
    { current: null, hides: false },
    { current: 'roles', options: { mobile: true }, hides: false },
  ];

  for (const { current, options, hides } of cases) {
    const instance = menu(current, options);

    try {
      assert.equal(instance.api.setCollapsed(true), hides, `${current}`);
      assert.equal(sidebarPreference.get().value, hides ? 'closed' : 'auto', `${current}`);
    } finally {
      sidebarPreference.set('auto');
      instance.destroy();
    }
  }
});

test('the keys change nothing in a section with no column', () => {
  const instance = menu('invoices');

  try {
    instance.api.toggle({ reason: 'keyboard' });
    assert.equal(sidebarPreference.get().value, 'auto');

    // The section's second page came later: there is a column now, and it goes once the page does.
    const leave = instance.api.place({ section: 'billing', value: 'plans' });

    instance.api.toggle({ reason: 'keyboard' });
    assert.equal(sidebarPreference.get().value, 'closed');

    sidebarPreference.set('auto');
    leave();
    instance.api.toggle({ reason: 'keyboard' });
    assert.equal(sidebarPreference.get().value, 'auto');
  } finally {
    sidebarPreference.set('auto');
    instance.destroy();
  }
});

test("a column's HTML is the same at every width, and what is hidden is out of reach in the browser", () => {
  const desktop = menu('roles');
  const tablet = menu('roles', { tablet: true });

  try {
    // A section that streams in late hydrates once the width is known: an attribute would differ.
    assert.deepEqual(
      partAttrs(tablet.part('pages', { value: 'people' })),
      partAttrs(desktop.part('pages', { value: 'people' })),
    );

    const el = { inert: undefined };
    const part = desktop.part('pages', { value: 'people' });
    const stop = sidebar.slots.pages.bind(el, part);

    assert.equal(el.inert, false);
    desktop.setOptions({ pages: true, tablet: true });
    assert.equal(el.inert, true);
    desktop.setOptions({ pages: true });
    assert.equal(el.inert, false);
    stop();
  } finally {
    desktop.destroy();
    tablet.destroy();
  }
});

test("a page's section is current with it, also where the two have one key", () => {
  const nav = sidebarNav({ current: 'people', section: 'people', fixed: true });

  try {
    const home = nav.part('item', { value: 'home' });
    const team = nav.part('item', { value: 'people', branch: true });
    const people = nav.part('item', { value: 'page:people', page: 'people', parent: 'people' });

    assert.equal(partAttrs(home)['aria-current'], undefined);
    assert.equal(partAttrs(team)['aria-current'], 'true');
    assert.equal(partAttrs(team)['aria-expanded'], 'false');
    assert.equal(partAttrs(people)['aria-current'], 'page');

    nav.api.reveal('people');
    assert.equal(partAttrs(team)['aria-expanded'], 'true');
    nav.api.toggle('people');
    assert.equal(partAttrs(team)['aria-expanded'], 'false');
  } finally {
    nav.destroy();
  }
});

test('the stylesheet hides a column and its button whatever display a look gives them', () => {
  const css = readFileSync(new URL('../src/styles/required.css', import.meta.url), 'utf8');
  const hidden = css.match(/:where\(\s*\[data-slot='sidebar-pages'\]:not\([\s\S]*?\{([^}]*)\}/);

  assert.match(hidden[0], /\[data-sidebar='closed'\] \[data-slot='sidebar-pages'\]/);
  assert.match(hidden[0], /\[data-sidebar='open'\] \[data-slot='sidebar-pages-show'\]/);
  assert.match(hidden[1], /display: none !important/);
});
