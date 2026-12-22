import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import * as HeadlessPopover from '@ui-sdk/react/popover';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
} from '../dist/components/alert-dialog/alert-dialog.js';
import {
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../dist/components/dialog/dialog.js';
import {
  Drawer,
  DrawerCloseButton,
  DrawerContent,
  DrawerTitle,
} from '../dist/components/drawer/drawer.js';
import { HoverCard, HoverCardContent } from '../dist/components/hover-card/hover-card.js';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSubmenu,
  MenuSubmenuTrigger,
} from '../dist/components/menu/menu.js';
import { Menubar } from '../dist/components/menubar/menubar.js';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '../dist/components/navigation-menu/navigation-menu.js';
import {
  Popover,
  PopoverArrow,
  PopoverCloseButton,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
} from '../dist/components/popover/index.js';
import { ToastBody, ToastContent, ToastIcon } from '../dist/components/toast/toast.js';
import { Tooltip, TooltipArrow, TooltipContent } from '../dist/components/tooltip/index.js';
import { TourDescription, TourTitle } from '../dist/components/tour/tour.js';
import { compileCss } from './tailwind.mjs';

/*
 * The popups' looks are CSS keyed on their slots (popover.css, tooltip.css …), on the shared
 * pieces of looks/popup.css and looks/list.css: a className is the app's alone, and an app's own
 * element takes those pieces as classes.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

const root = new URL('..', import.meta.url).pathname;

/** The theme compiled with the given classes, as an app that writes them would get it. */
async function compiled(candidates) {
  const css = `@import 'tailwindcss';\n${readFileSync(`${root}src/styles/styles.css`, 'utf8')}`;
  const compiler = await compileCss(css, `${root}src/styles`);

  return compiler.build(candidates);
}

const pieces = [
  'popup-surface',
  'in-place-popup',
  'anchored-out-of-flow',
  'anchored-motion',
  'modal-motion',
  'dialog-frame',
  'sheet-presentation',
  'backdrop',
  'popup-arrow',
  'popup-arrow-border',
  'popup-header',
  'popup-footer',
  'popup-close',
  'popup-title',
  'popup-description',
  'popup-body',
  'popup-body-viewport',
  'modal-width-sm',
  'modal-width-md',
  'modal-width-lg',
  'modal-width-xl',
  'modal-width-2xl',
  'list-row',
  'list-group-label',
  'list-separator',
  'nested-dialog-motion',
];

test('every popup and list piece is a class an app can write', async () => {
  const css = await compiled([]);

  for (const name of pieces) {
    assert.ok(new RegExp(`\\.${name}[\\s,{[]`).test(css), `.${name} is missing`);
  }
});

test("no piece shares a name with Tailwind's own utilities", async () => {
  // Tailwind's `list-item` (display: list-item) would win over a piece of that name.
  const compiler = await compileCss("@import 'tailwindcss';", `${root}src/styles`);
  const css = compiler.build(pieces);

  for (const name of pieces) {
    assert.ok(!new RegExp(`\\.${name}[\\s[{:]`).test(css), `Tailwind has its own .${name}`);
  }
});

test('the theme draws the popover and the tooltip by their slots', async () => {
  const css = await compiled([]);

  for (const slot of [
    'popover-content',
    'popover-header',
    'popover-title',
    'popover-description',
    'popover-footer',
    'popover-arrow',
    'tooltip-content',
    'tooltip-arrow',
    'menu-content',
    'menu-item',
    'menu-submenu-trigger',
    'menu-item-reason',
    'menubar',
    'dialog-backdrop',
    'dialog-content',
    'dialog-scroller',
    'alert-dialog-content',
    'drawer-content',
    'drawer-scroller',
    'drawer-handle',
    'hover-card-content',
    'hover-card-arrow',
    'toast-region',
    'toast',
    'toast-content',
    'toast-icon',
    'toast-action',
    'toast-cancel',
    'toast-close',
    'tour-content',
    'tour-spotlight',
    'tour-ring',
    'tour-text',
    'navigation-menu-trigger',
    'navigation-menu-link',
    'navigation-menu-chevron',
    'navigation-menu-content',
    'navigation-menu-viewport',
  ]) {
    assert.ok(new RegExp(`\\[data-slot=['"]?${slot}['"]?\\]`).test(css), `${slot} has no rule`);
  }
});

/** A popup's ×: a button under its own slot with no look written on it, its icon the CSS's. */
function assertClose(html, part) {
  const [button] =
    html.match(new RegExp(`<button[^>]*data-slot="${part}-close-button"[^>]*>.*?</button>`)) ?? [];

  assert.ok(button, part);
  assert.match(button, /type="button"/);
  assert.match(button, /data-close-button=""/);
  assert.match(button, /aria-label="Close"/);
  assert.doesNotMatch(button, /data-(variant|tone|size)=| class=/);
  assert.ok(button.includes(`<span data-slot="${part}-close-icon" aria-hidden="true"></span>`));
}

test('Popover: its parts carry no class of the kit; a className stays the app’s', () => {
  const html = render(
    Popover,
    { defaultOpen: true },
    h(
      PopoverContent,
      { className: 'w-64' },
      h(PopoverArrow),
      h(
        PopoverHeader,
        { className: 'gap-2' },
        h(PopoverTitle, null, 'Recommended materials'),
        h(PopoverDescription, null, 'Read chapter 3.'),
      ),
      h(PopoverFooter),
      h(PopoverCloseButton),
    ),
  );

  assert.match(
    html,
    /<div[^>]* class="w-64"[^>]*data-slot="popover-content"|data-slot="popover-content"[^>]* class="w-64"/,
  );
  assert.match(html, /<div data-slot="popover-header" class="gap-2">/);
  assert.match(html, /<div data-slot="popover-footer"><\/div>/);
  assert.doesNotMatch(html, /class="[^"]*(popup|rounded|p-\(|text-heading)/);
  // The × is a part of its own, placed by the content's rule for its `data-close-button`.
  assertClose(html, 'popover');
});

test('Tooltip: the content and the arrow carry no class of the kit', () => {
  const html = render(
    Tooltip,
    { defaultOpen: true },
    h(TooltipContent, null, h(TooltipArrow), 'Passing score is 70%'),
  );

  assert.match(html, /data-slot="tooltip-content"/);
  assert.doesNotMatch(html, /class=/);
});

// Tour stands on ui-sdk's Popover, not the kit's (which is the browser's popover now).
test("Tour's title and description are its own slots, not the popover's", () => {
  const html = render(
    HeadlessPopover.Popover,
    { defaultOpen: true },
    h(
      HeadlessPopover.PopoverContent,
      null,
      h(TourTitle, null, 'Welcome'),
      h(TourDescription, null, 'Three stops.'),
    ),
  );

  assert.match(html, /<h2 [^>]*data-slot="tour-title"/);
  assert.match(html, /<p [^>]*data-slot="tour-description"/);
  assert.doesNotMatch(html, /data-slot="popover-(title|description)"/);
});

test("Menu: no class of the kit; a submenu's trigger is its own slot, not ui-sdk's menu-trigger", () => {
  const html = render(
    Menu,
    { defaultOpen: true },
    h(
      MenuContent,
      { className: 'w-56' },
      h(MenuItem, { disabled: true, disabledReason: 'Answer every question first.' }, 'Delete'),
      h(MenuSubmenu, null, h(MenuSubmenuTrigger, null, 'Assign to')),
    ),
  );

  assert.match(html, /data-slot="menu-content"/);
  assert.match(html, /class="w-56"/);
  assert.match(html, /<span data-slot="menu-item-reason" id="[^"]+" aria-hidden="true">/);
  assert.match(html, /data-slot="menu-submenu-trigger"/);
  assert.doesNotMatch(html, /data-slot="menu-trigger"/);
  assert.match(html, /<span data-slot="menu-submenu-icon" aria-hidden="true"><\/span>/);
  // Only the app's class.
  assert.deepEqual(html.match(/class="[^"]*"/g), ['class="w-56"']);
});

test('Menubar: its slot and orientation, no class', () => {
  const html = render(Menubar, { 'aria-label': 'Test' });

  assert.match(html, /data-slot="menubar"/);
  assert.doesNotMatch(html, /class=/);
});

test('Dialog: its size on the popup when given; the parts carry no class of the kit', () => {
  const html = render(
    Dialog,
    { defaultOpen: true },
    h(
      DialogContent,
      { className: 'mt-8' },
      h(DialogHeader, null, h(DialogTitle, null, 'Rename the group')),
      h(DialogBody, null, 'Steps'),
      h(DialogFooter),
      h(DialogCloseButton),
    ),
  );

  assert.match(html, /data-slot="dialog-content"/);
  assert.doesNotMatch(html, /data-size=/);
  assertClose(html, 'dialog');
  assert.match(html, /<div data-slot="dialog-scroller">/);
  assert.match(html, /data-dialog-body=""/);
  assert.match(html, /class="mt-8"/);
  assert.doesNotMatch(html, /dialog-frame|modal-motion|popup-(body|header|footer|title)/);
  assert.match(
    render(Dialog, { defaultOpen: true }, h(DialogContent, { size: 'xl' })),
    /data-size="xl"/,
  );
});

test('AlertDialog and Drawer: their parts carry no class of the kit', () => {
  const alert = render(
    AlertDialog,
    { defaultOpen: true },
    h(AlertDialogContent, { size: 'sm' }, h(AlertDialogTitle, null, 'Void this attempt?')),
  );

  assert.match(alert, /data-slot="alert-dialog-content"/);
  assert.match(alert, /data-size="sm"/);
  assert.doesNotMatch(alert, /class=/);

  const drawer = render(
    Drawer,
    { defaultOpen: true },
    h(DrawerContent, null, h(DrawerTitle, null, 'Calls on 12 November')),
  );

  assert.match(drawer, /<div data-slot="drawer-scroller">/);
  assert.doesNotMatch(drawer, /popup-|max-h-sheet|rounded-t-xl/);
});

test('DrawerCloseButton: a slot of its own, its × for the CSS to draw, and children in its place', () => {
  const close = (props, ...children) =>
    render(
      Drawer,
      { defaultOpen: true },
      h(DrawerContent, null, h(DrawerCloseButton, props, ...children)),
    );

  const html = close(null);
  const button = html.match(/<button[^>]*data-slot="drawer-close-button"[^>]*>/)?.[0];

  assert.match(button, / aria-label="Close"/);
  assert.match(button, / data-close-button=""/);
  assert.doesNotMatch(button, / data-(variant|tone|size)=/);
  assert.match(html, /<span data-slot="drawer-close-icon" aria-hidden="true"><\/span>/);
  assert.doesNotMatch(html, /<svg/);
  assert.doesNotMatch(close(null, 'Done'), /drawer-close-icon/);
});

test('HoverCard: the card carries no class of the kit', () => {
  const html = render(HoverCard, { defaultOpen: true }, h(HoverCardContent, null, 'Ana Pop'));

  assert.match(html, /data-slot="hover-card-content"/);
  assert.doesNotMatch(html, /popup-surface|w-80/);
});

test('Toast: its row and icon carry no class of the kit; the icon tells its type', () => {
  const html = render(
    ToastContent,
    null,
    h(ToastIcon, { type: 'success' }),
    h(ToastBody, null, 'Saved'),
  );

  assert.match(html, /<div data-slot="toast-content">/);
  assert.match(
    html,
    /<span data-slot="toast-icon" data-type="success" aria-hidden="true"><\/span>/,
  );
  assert.match(html, /<div data-slot="toast-body">Saved<\/div>/);
  assert.doesNotMatch(html, /text-success|size-icon-md/);
  assert.equal(render(ToastIcon, { type: 'default' }), '');
});

test('NavigationMenu: a variant on its trigger and link, default written too; no class of the kit', () => {
  const html = render(
    NavigationMenu,
    { 'aria-label': 'Main' },
    h(
      NavigationMenuList,
      null,
      h(NavigationMenuItem, null, h(NavigationMenuTrigger, null, 'Learning')),
      h(
        NavigationMenuItem,
        null,
        h(NavigationMenuLink, { href: '/tests', variant: 'bar' }, 'Tests'),
      ),
    ),
  );

  assert.match(
    html,
    /data-slot="navigation-menu-trigger"[^>]*data-variant="default"|data-variant="default"[^>]*data-slot="navigation-menu-trigger"/,
  );
  assert.match(html, /data-variant="bar"/);
  assert.match(html, /data-slot="navigation-menu-chevron"/);
  assert.doesNotMatch(html, /class="(?!lucide)/);
});
