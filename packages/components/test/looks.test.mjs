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
      .filter((path) => path.startsWith('components/') && path.endsWith('.look.css'))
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

test('the editor imports its share too, before its own rules, and what it needs before that', () => {
  const css = read('../../editor/src/editor.css').replace(/\/\*[\s\S]*?\*\//g, '');

  assert.match(css.trim(), /^@import '\.\/required\.css';\s*@import '\.\/editor\.look\.css';/);
});

/** Every component, one without CSS of its own too: its parts may be dressed in another's file. */
const folders = readdirSync(new URL('components/', src)).toSorted((a, b) => b.length - a.length);

/** The parts a stylesheet's rules are for, wherever those parts stand. */
function dressed(path) {
  const found = new Set();

  postcss.parse(read(path)).walkRules((rule) => {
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

      if (slot !== undefined) {
        found.add(slot);
      }
    }
  });

  return [...found].toSorted(byName);
}

/** Those of them that are other components'. */
function strangers(file) {
  const own = file.split('/')[0];

  return dressed(`components/${file}`).filter(
    (slot) => ownerOf(slot, folders) !== own && ownerOf(slot) !== own,
  );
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
  'date-time-picker.css': ['date-picker-group'],
  'diagram.css': ['toolbar-button'],
  'kbd.css': [
    'alert-dialog-shortcut',
    'dialog-shortcut',
    'drawer-shortcut',
    'popover-shortcut',
    'tooltip-shortcut',
  ],
  'sidebar.css': ['drawer-content'],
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
 * dresses no part.
 */
test('foundation.css dresses no part', () => {
  const dressing = readdirSync(new URL('styles/shared/', src)).filter(
    (file) => dressed(`styles/shared/${file}`).length > 0,
  );

  assert.deepEqual(dressing, []);
});
