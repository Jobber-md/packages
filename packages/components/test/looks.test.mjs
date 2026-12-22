import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import postcss from 'postcss';

import { closing, lookFiles, members, ownerOf, slotOf } from '../scripts/looks.mjs';

const byName = (a, b) => (a < b ? -1 : 1);

const src = new URL('../src/', import.meta.url);

const read = (file) => readFileSync(new URL(file, src), 'utf8');

const stylesheets = readdirSync(new URL('components/', src), { recursive: true })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file.endsWith('.css'));

test('scripts/looks.mjs gives the committed files, byte for byte, and no other', () => {
  const files = lookFiles();

  for (const [path, css] of Object.entries(files)) {
    assert.equal(read(path), css, `${path}: run \`pnpm looks\``);
  }

  assert.deepEqual(
    stylesheets.filter((file) => file.endsWith('.look.css')).toSorted(byName),
    Object.keys(files)
      .filter((path) => path.endsWith('.look.css'))
      .map((path) => path.replace('components/', ''))
      .toSorted(byName),
  );
});

/* First, or the shared look would win over the component's own rules. */
test('a component imports its share of the looks, before its own rules', () => {
  for (const file of stylesheets.filter((name) => name.endsWith('.look.css'))) {
    const [folder, name] = file.split('/');
    const css = read(`components/${folder}/${folder}.css`).replace(/\/\*[\s\S]*?\*\//g, '');

    assert.ok(css.trim().startsWith(`@import './${name}';`), `${folder}.css imports ${name} first`);
  }
});

/** Every component, one without CSS of its own too: its parts may be dressed in another's file. */
const folders = readdirSync(new URL('components/', src)).toSorted((a, b) => b.length - a.length);

/** The parts of other components that a stylesheet's rules are for, wherever those parts stand. */
function strangers(file) {
  const own = file.split('/')[0];
  const found = new Set();

  postcss.parse(read(`components/${file}`)).walkRules((rule) => {
    for (let at = rule.parent; at; at = at.parent) {
      if (at.type === 'rule') {
        return;
      }
    }

    for (const selector of rule.selectors.flatMap((one) => {
      const open = /^:(is|where)\(/.exec(one)?.[0].length;

      return open ? members(one.slice(open, closing(one, open - 1))) : [one];
    })) {
      const slot = slotOf(selector);

      if (slot !== undefined && ownerOf(slot, folders) !== own && ownerOf(slot) !== own) {
        found.add(slot);
      }
    }
  });

  return [...found].toSorted(byName);
}

/*
 * An app takes the theme's files one by one, so a component's file dresses its own parts, and
 * another's only inside them. The first are its own under another name; the rest still dress
 * another's by themselves: a list to empty, not to add to.
 */
const known = {
  'chart-bar.css': [
    'bar-chart-skeleton',
    'bar-chart-skeleton-label',
    'bar-chart-skeleton-row',
    'bar-chart-skeleton-track',
    'chart-bars',
    'chart-bars-skeleton',
    'chart-bars-skeleton-header',
    'chart-bars-skeleton-item',
  ],
  'chart-column.css': ['chart-columns'],
  'chart-line.css': ['chart-dot'],
  'fieldset.css': ['field-legend', 'field-set'],
  'file-dropzone.css': ['file-input-dropzone', 'file-input-trigger'],
  'row-list.css': [
    'row',
    'row-body',
    'row-end',
    'row-media',
    'row-meta',
    'row-skeleton',
    'row-skeleton-body',
    'row-skeleton-media',
    'row-title',
  ],

  'command.css': ['dialog-content'],
  'date-input.css': ['time-input', 'time-input-segment'],
  'date-time-picker.css': ['date-picker-group'],
  'diagram.css': ['toolbar-button'],
  'kbd.css': [
    'alert-dialog-shortcut',
    'dialog-shortcut',
    'drawer-shortcut',
    'popover-shortcut',
    'tooltip-shortcut',
  ],
  'sidebar.css': ['button', 'drawer-content'],
  'skeleton.css': [
    'alert-skeleton',
    'avatar-skeleton',
    'badge-skeleton',
    'button-skeleton',
    'calendar-skeleton',
    'chart-skeleton',
    'control-skeleton',
    'date-picker-skeleton',
    'date-range-picker-skeleton',
    'date-time-picker-skeleton',
    'row-skeleton-media',
    'text-skeleton',
    'text-skeleton-line',
  ],
  'toolbar.css': ['diagram-controls', 'diagram-node-toolbar', 'menu-trigger'],
};

test("a component's file dresses no other's part by itself, but for the ones known", () => {
  const found = Object.fromEntries(
    stylesheets
      .map((file) => [file.split('/')[1], strangers(file)])
      .filter(([, list]) => list.length),
  );

  assert.deepEqual(found, known);
});

/*
 * What foundation.css brings is on every page of an app that takes one component's file, so it
 * dresses no part. These looks aren't shared out yet: a list to empty too.
 */
const unshared = [
  'control.css',
  'list.css',
  'pending.css',
  'popup.css',
  'prose.css',
  'scroll-fade.css',
  'scrollbar.css',
  'sidebar.css',
];

test('foundation.css dresses no part, but for the looks not shared out yet', () => {
  const dressing = readdirSync(new URL('styles/shared/', src)).filter((file) =>
    /\[data-slot='/.test(read(`styles/shared/${file}`).replace(/\/\*[\s\S]*?\*\//g, '')),
  );

  assert.deepEqual(dressing.toSorted(byName), unshared);
});
