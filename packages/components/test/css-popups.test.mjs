import assert from 'node:assert/strict';
import { test } from 'node:test';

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
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerTitle,
} from '../dist/components/drawer/drawer.js';
import {
  HoverCard,
  HoverCardArrow,
  HoverCardContent,
  HoverCardTrigger,
} from '../dist/components/hover-card/index.js';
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

/*
 * The popups' looks are the app's CSS, keyed on their slots: the kit writes no class on a part, and a
 * className is the app's alone.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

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

test("Tour's title and description are its own slots, not the popover's", () => {
  const html = render(
    'div',
    null,
    h(TourTitle, null, 'Welcome'),
    h(TourDescription, null, 'Three stops.'),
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
  assert.match(html, /<div data-slot="dialog-body">Steps<\/div>/);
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
    h(
      DrawerContent,
      null,
      h(DrawerTitle, null, 'Calls on 12 November'),
      h(DrawerBody, { className: 'mt-2' }, 'Calls'),
    ),
  );

  assert.match(drawer, /<div data-slot="drawer-scroller">/);
  assert.match(drawer, /<div data-slot="drawer-body" class="mt-2">Calls<\/div>/);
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

test('HoverCard: the popover of the browser, in place, with a link for its trigger', () => {
  const html = render(
    HoverCard,
    { defaultOpen: true },
    h(HoverCardTrigger, { href: '/people/42' }, 'Ana Pop'),
    h(HoverCardContent, null, h(HoverCardArrow), 'Teacher'),
  );

  assert.match(html, /<a [^>]*data-slot="hover-card-trigger"[^>]*href="\/people\/42"/);
  assert.match(html, /<div popover="manual"[^>]*data-open=""[^>]*data-slot="hover-card-content"/);
  assert.match(html, /<div aria-hidden="true" data-slot="hover-card-arrow">/);
});

test('HoverCard: closed, the card is not on the page, unless kept there hidden', () => {
  const closed = (props) => render(HoverCard, null, h(HoverCardContent, props, 'Teacher'));

  assert.equal(closed(null), '');
  assert.match(closed({ keepMounted: true }), / hidden=""[^>]*data-closed=""/);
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

test('NavigationMenu: the variant given on its trigger and link; no class of the kit', () => {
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

  assert.doesNotMatch(
    html.match(/<[^>]*data-slot="navigation-menu-trigger"[^>]*>/)[0],
    /data-variant/,
  );
  assert.match(html, /data-variant="bar"/);
  assert.match(html, /data-slot="navigation-menu-chevron"/);
  assert.doesNotMatch(html, /class="(?!lucide)/);
});
