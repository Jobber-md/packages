import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import * as AlertDialog from '../dist/components/alert-dialog/alert-dialog.js';
import { AlertSkeleton } from '../dist/components/alert/alert-skeleton.js';
import { AvatarSkeleton } from '../dist/components/avatar/avatar-skeleton.js';
import { Avatar, AvatarGroupCount } from '../dist/components/avatar/avatar.js';
import { BadgeSkeleton } from '../dist/components/badge/badge-skeleton.js';
import { ButtonSkeleton } from '../dist/components/button/button-skeleton.js';
import { Card, CardTitle } from '../dist/components/card/card.js';
import { CodeBlock } from '../dist/components/code-block/code-block.js';
import { DataList } from '../dist/components/data-list/data-list.js';
import * as Dialog from '../dist/components/dialog/dialog.js';
import * as Drawer from '../dist/components/drawer/drawer.js';
import { Empty } from '../dist/components/empty/empty.js';
import { Kbd } from '../dist/components/kbd/kbd.js';
import { MessageBubble, Message } from '../dist/components/message/message.js';
import { Meter } from '../dist/components/meter/meter.js';
import * as Popover from '../dist/components/popover/popover.js';
import { ProgressRing } from '../dist/components/progress-ring/progress-ring.js';
import { Progress } from '../dist/components/progress/progress.js';
import { Separator } from '../dist/components/separator/separator.js';
import { ControlSkeleton } from '../dist/components/skeleton/control-skeleton.js';
import { Skeleton } from '../dist/components/skeleton/skeleton.js';
import { TextSkeleton } from '../dist/components/skeleton/text-skeleton.js';
import { Spinner } from '../dist/components/spinner/spinner.js';
import { Table, TableCell } from '../dist/components/table/table.js';
import { Tabs, TabsList, TabsTab } from '../dist/components/tabs/tabs.js';
import { TextLink } from '../dist/components/text-link/text-link.js';
import * as Tooltip from '../dist/components/tooltip/tooltip.js';

/*
 * The display components whose looks are CSS (skeleton.css, avatar.css …): their axes reach the
 * element as `data-*`, defaults too, and a className is the app's alone.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

const src = new URL('../src/', import.meta.url).pathname;

/** The attributes of the first element in `html`, or of the first with the slot given, by name. */
function attributesOf(html, slot) {
  const start = slot ? html.search(new RegExp(`<[a-z]+ [^>]*data-slot="${slot}"`)) : 0;
  const tag = html.slice(start, html.indexOf('>', start));

  return Object.fromEntries(
    [...tag.matchAll(/ ([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]),
  );
}

/** Each case's element (the first, or the one with `slot`) has exactly the attributes expected. */
function assertAttributes(cases) {
  for (const { html, slot, expected } of cases) {
    assert.deepEqual(attributesOf(html, slot), expected);
  }
}

/** Every .tsx file under a folder. */
async function sources(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.tsx'))
    .map((entry) => join(entry.parentPath, entry.name));
}

test('Skeleton: its slot, the page by default, hidden, and a className as it is', () => {
  assert.equal(
    render(Skeleton, { className: 'h-32 w-full' }),
    '<div data-slot="skeleton" data-surface="page" aria-hidden="true" class="h-32 w-full"></div>',
  );
});

test('TextSkeleton: a line per `lines`, each a bar, sm by default', () => {
  const html = render(TextSkeleton, { lines: 3, className: 'w-48' });

  assert.match(
    html,
    /^<div data-slot="text-skeleton" data-size="sm" aria-hidden="true" class="w-48">/,
  );
  assert.equal(html.match(/data-slot="text-skeleton-line"/g)?.length, 3);
  assert.equal(html.match(/data-slot="skeleton"/g)?.length, 3);
  assert.doesNotMatch(html, /class="(?!w-48)/);
});

test("The skeletons of components: their own slot and size, no class of the kit's", () => {
  const shown = { 'data-surface': 'page', 'aria-hidden': 'true' };

  const cases = [
    {
      html: render(BadgeSkeleton),
      expected: { 'data-slot': 'badge-skeleton', 'data-size': 'sm' },
    },
    {
      html: render(ButtonSkeleton, { size: 'lg' }),
      expected: { 'data-slot': 'button-skeleton', 'data-size': 'lg', 'data-rounded': 'md' },
    },
    {
      html: render(ButtonSkeleton, { square: true, rounded: 'full' }),
      expected: {
        'data-slot': 'button-skeleton',
        'data-size': 'md',
        'data-rounded': 'full',
        'data-square': '',
      },
    },
    {
      html: render(AlertSkeleton),
      expected: { 'data-slot': 'alert-skeleton' },
    },
    {
      html: render(AvatarSkeleton),
      expected: { 'data-slot': 'avatar-skeleton', 'data-size': 'md' },
    },
    {
      html: render(ControlSkeleton),
      expected: { 'data-slot': 'control-skeleton', 'data-size': 'md' },
    },
  ];

  for (const { html, expected } of cases) {
    assert.deepEqual(attributesOf(html), { ...expected, ...shown });
  }
});

test("AlertSkeleton: the title's line apart, then the text's lines together", () => {
  const one = render(AlertSkeleton);
  const titled = render(AlertSkeleton, { titled: true, lines: 2 });

  assert.equal(one.match(/data-slot="alert-skeleton-line"/g)?.length, 1);
  assert.equal(titled.match(/data-slot="alert-skeleton-line"/g)?.length, 3);
  assert.ok(titled.indexOf('alert-skeleton-line') < titled.indexOf('alert-skeleton-text'));
});

test('skeleton.css draws the block for every slot a skeleton of the kit renders a Skeleton under', async () => {
  const css = await readFile(join(src, 'components/skeleton/skeleton.css'), 'utf8');
  const block = css.slice(css.indexOf(':where('), css.indexOf(') {'));
  const slots = new Set();

  for (const file of await sources(join(src, 'components'))) {
    const code = await readFile(file, 'utf8');

    for (const [, slot] of code.matchAll(/<(?:Skeleton|ControlSkeleton)\s+data-slot="([^"]+)"/g)) {
      slots.add(slot);
    }
  }

  assert.ok(slots.size > 5);

  for (const slot of slots) {
    assert.ok(block.includes(`[data-slot='${slot}']`), `${slot} is missing from skeleton.css`);
  }
});

test('Avatar and its count: md by default, no class of the kit', () => {
  assert.match(render(Avatar, {}), /data-slot="avatar"/);
  assert.match(render(Avatar, {}), /data-size="md"/);
  assert.doesNotMatch(render(Avatar, {}), / class=/);
  assert.equal(
    render(AvatarGroupCount, { size: 'sm' }, '+3'),
    '<span data-slot="avatar-group-count" data-size="sm">+3</span>',
  );
});

test("Kbd, Separator and Spinner: their slots, ui-sdk's orientation, a className as it is", () => {
  assert.equal(render(Kbd, {}, 'K'), '<kbd data-slot="kbd">K</kbd>');
  assert.match(render(Separator, {}), /data-orientation="horizontal"/);
  assert.match(render(Separator, { orientation: 'vertical' }), /data-orientation="vertical"/);
  assert.doesNotMatch(render(Separator, {}), / class=/);
  assert.match(render(Spinner, { className: 'size-6' }), /data-slot="spinner"/);
  assert.match(
    render(Spinner, { className: 'size-6' }),
    /class="lucide lucide-loader-circle[^"]*size-6"/,
  );
});

test('Card, Empty and CodeBlock: their axes as data-*, defaults too, a className as it is', () => {
  assertAttributes([
    {
      html: render(Card, { className: 'app' }),
      expected: {
        'data-slot': 'card',
        'data-variant': 'outline',
        'data-size': 'md',
        'data-align': 'start',
        class: 'app',
      },
    },
    {
      html: render(CardTitle, {}, 'Plan'),
      expected: { 'data-slot': 'card-title', 'data-size': 'md' },
    },
    {
      html: render(Empty, { className: 'app' }),
      expected: {
        'data-slot': 'empty',
        'data-size': 'section',
        'data-layout': 'centered',
        'data-variant': 'plain',
        class: 'app',
      },
    },
    {
      html: render(CodeBlock, { className: 'app' }),
      expected: { 'data-slot': 'code-block', 'data-tone': 'neutral', class: 'app' },
    },
  ]);
});

test('DataList, Table and TextLink: their axes as data-*, defaults too, a className as it is', () => {
  assertAttributes([
    {
      html: render(DataList, { className: 'app' }),
      expected: {
        'data-slot': 'data-list',
        'data-orientation': 'vertical',
        'data-size': 'md',
        class: 'app',
      },
    },
    {
      html: render(Table, { className: 'app' }),
      slot: 'table',
      expected: { 'data-slot': 'table', 'data-layout': 'table', 'data-size': 'md', class: 'app' },
    },
    {
      html: render(TextLink, { href: '#plan', className: 'app' }, 'Plan'),
      expected: {
        href: '#plan',
        class: 'app',
        'data-slot': 'text-link',
        'data-underline': 'always',
      },
    },
  ]);

  assert.match(
    render(Table, {}, h('tbody', {}, h('tr', {}, h(TableCell, {}, '1')))),
    /<td data-slot="table-cell" data-kind="default">/,
  );
});

test('Card writes its own slot over one passed in, so render composition keeps its look', () => {
  assert.equal(attributesOf(render(Card, { 'data-slot': 'sortable-item' }))['data-slot'], 'card');
});

test('Progress, Meter and ProgressRing: the primary tone by default, any of the six', () => {
  const name = { 'aria-label': 'Done', value: 40 };

  assert.match(render(Progress, name), /data-tone="primary"/);
  assert.match(render(Progress, { ...name, tone: 'danger' }), /data-tone="danger"/);
  assert.match(render(Meter, name), /data-tone="primary"/);
  assert.match(
    render(ProgressRing, name),
    /data-slot="progress-ring" data-size="md" data-tone="primary"/,
  );
  assert.doesNotMatch(render(Progress, name), / class=/);
});

test('Message: its side and its bubble as data-*, defaults too', () => {
  assert.equal(render(Message, {}, 'Hi'), '<div data-slot="message" data-align="start">Hi</div>');
  assert.equal(
    render(MessageBubble, { className: 'app' }, 'Hi'),
    '<div data-slot="message-bubble" data-tone="neutral" data-size="md" class="app">Hi</div>',
  );
  assert.match(
    render(MessageBubble, { current: true }, 'Hi'),
    /data-current="" aria-current="true"/,
  );
});

test("Tabs: the list, each tab and the indicator carry the root's look, for tabs inside tabs", () => {
  const tabs = (props) =>
    render(
      Tabs,
      { defaultValue: 'a', ...props },
      h(TabsList, { 'aria-label': 'Sections' }, h(TabsTab, { value: 'a' }, 'A')),
    );

  const segmented = tabs({});
  const line = tabs({ variant: 'line', size: 'sm' });

  assert.equal(attributesOf(segmented, 'tabs-list')['data-variant'], 'segmented');
  assert.equal(attributesOf(segmented, 'tabs-indicator')['data-variant'], 'segmented');
  assert.equal(attributesOf(segmented, 'tabs-tab')['data-variant'], 'segmented');
  assert.equal(attributesOf(segmented, 'tabs-tab')['data-size'], 'md');
  assert.equal(attributesOf(line, 'tabs-tab')['data-variant'], 'line');
  assert.equal(attributesOf(line, 'tabs-tab')['data-size'], 'sm');
  assert.doesNotMatch(segmented, / class=/);
});

test('No moved component draws its look from a recipe, a class merge or a cached look', async () => {
  const moved = [
    'accordion',
    'avatar',
    'breadcrumb',
    'card',
    'code-block',
    'collapsible',
    'contents',
    'data-list',
    'empty',
    'flag',
    'link-overlay',
    'message',
    'meter',
    'pagination',
    'progress',
    'progress-ring',
    'row-list',
    'scroll-area',
    'scroll-fade',
    'separator',
    'skeleton',
    'skip-nav',
    'spinner',
    'table',
    'tabs',
    'text-link',
    'tree',
  ];

  const theme = await readFile(join(src, 'styles/styles.css'), 'utf8');

  for (const name of moved) {
    assert.ok(
      theme.includes(`../components/${name}/${name}.css`),
      `styles.css imports ${name}.css`,
    );

    for (const file of await sources(join(src, 'components', name))) {
      const code = await readFile(file, 'utf8');

      assert.doesNotMatch(code, /from '#\/utils\/(tv|variant-cache)\.js'|\.styles\.js'/, file);

      // Collapsible keeps `group` on its trigger, the marker an app's `group-data-open:` reads.
      if (!file.endsWith('collapsible.tsx')) {
        assert.doesNotMatch(code, /mergeClass|\bcn\(/, file);
      }
    }
  }
});

test("The popups' shortcuts: ui-sdk's slot, drawn by kbd.css, no class of the kit's", async () => {
  const kbd = await readFile(join(src, 'components/kbd/kbd.css'), 'utf8');

  const popups = {
    dialog: [Dialog.Dialog, Dialog.DialogTrigger, Dialog.DialogShortcut],
    'alert-dialog': [
      AlertDialog.AlertDialog,
      AlertDialog.AlertDialogTrigger,
      AlertDialog.AlertDialogShortcut,
    ],
    drawer: [Drawer.Drawer, Drawer.DrawerTrigger, Drawer.DrawerShortcut],
    popover: [Popover.Popover, Popover.PopoverTrigger, Popover.PopoverShortcut],
    tooltip: [Tooltip.Tooltip, Tooltip.TooltipTrigger, Tooltip.TooltipShortcut],
  };

  for (const [name, [Root, Trigger, Shortcut]] of Object.entries(popups)) {
    const html = render(Root, { shortcut: 'mod+k' }, h(Trigger, {}, 'Open', h(Shortcut)));
    const slot = `${name}-shortcut`;

    assert.ok(attributesOf(html, slot), `${name} renders its shortcut`);
    assert.equal(attributesOf(html, slot).class, undefined, `${slot} has no class`);
    assert.ok(kbd.includes(`[data-slot='${slot}']`), `kbd.css draws ${slot}`);
  }
});
