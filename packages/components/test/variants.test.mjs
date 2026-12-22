import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import postcss from 'postcss';

/*
 * What a part's variants are called and what its CSS holds are written in two places, and no type
 * sees both. Here they are held together: each value of each `*Variants` list has its rule, but for
 * one, which is the look of a part given none.
 */

const src = new URL('../src/components/', import.meta.url);

const dist = new URL('../dist/components/', import.meta.url);

/** An axis whose attribute isn't its name, or whose part is dressed in another's file. */
const elsewhere = {
  'card.heading': { attribute: 'size', slot: 'card-title' },
  'dateRangePicker.size': { file: 'date-picker' },
  'dateTimePicker.size': { file: 'date-picker' },
  'diagram.background': { attribute: 'variant', slot: 'diagram-background' },
  'sidebar.insetVariant': { attribute: 'variant', slot: 'sidebar-inset' },
  'skeleton.controlSize': { attribute: 'size', slot: 'control-skeleton' },
  'skeleton.textSize': { attribute: 'size', slot: 'text-skeleton' },
  'timeInput.size': { file: 'date-input' },
};

/** Axes that aren't a look: the part writes them always, and required.css goes by most of them. */
const notLooks = [
  // Which side of its node a port stands on: where its wires leave, too.
  'diagram.side',
  // The canvas's corner the controls and the minimap stand in.
  'diagram.position',
  // The way it scrolls.
  'scrollFade.orientation',
  // Which side of the page it stands on: the drawer's on a phone and its flyouts', too.
  'sidebar.side',
  // Whether it folds: what its trigger and its shortcut do.
  'sidebar.collapsible',
];

/*
 * The parts still to come (AGENTS.md, "The look leaves the parts"). Each list is exact, so a part
 * that is done leaves it.
 */

/** Axes with a rule for every value and none for a part without the attribute. */
const noDefaultInCss = ['audioPlayer.size', 'field.orientation'];

/** Files that still write a `variant`, a `tone` or a `size` nobody gave. */
const defaultsInMarkup = [
  'alert-dialog/alert-dialog.tsx',
  'audio-player/audio-player.tsx',
  'autocomplete/autocomplete.tsx',
  'combobox/combobox.tsx',
  'copy-button/copy-button.tsx',
  'date-input/date-input.tsx',
  'date-picker/date-picker.tsx',
  'date-range-picker/date-range-picker.tsx',
  'dialog/dialog.tsx',
  'input/input.tsx',
  'input-group/input-group.tsx',
  'number-input/number-input.tsx',
  'password-input/password-input.tsx',
  'segmented-control/segmented-control.tsx',
  'select/select.tsx',
  'time-input/time-input.tsx',
];

const kebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const folders = readdirSync(src);

/** Each rule's whole selector, its parents' in it, of a component's CSS. */
function selectorsOf(folder) {
  const found = [];

  for (const file of [`${folder}.look.css`, `${folder}.css`]) {
    const path = new URL(`${folder}/${file}`, src);

    if (existsSync(path)) {
      postcss.parse(readFileSync(path, 'utf8')).walkRules((rule) => {
        let whole = rule.selector;

        for (let at = rule.parent; at; at = at.parent) {
          if (at.type === 'rule') {
            whole = `${at.selector} ${whole}`;
          }
        }

        found.push(whole.replace(/\s+/g, ' '));
      });
    }
  }

  return found;
}

const axes = [];

for (const folder of folders) {
  for (const file of readdirSync(new URL(`${folder}/`, src))) {
    const isModule = /\.tsx?$/.test(file);
    const text = isModule ? readFileSync(new URL(`${folder}/${file}`, src), 'utf8') : '';

    if (/export const \w+Variants = /.test(text)) {
      const module = await import(new URL(`${folder}/${file.replace(/\.tsx?$/, '.js')}`, dist));

      for (const [list, values] of Object.entries(module)) {
        if (list.endsWith('Variants')) {
          for (const [axis, names] of Object.entries(values)) {
            const name = `${list.replace(/Variants$/, '')}.${axis}`;
            const { attribute = kebab(axis), slot, file: from = folder } = elsewhere[name] ?? {};
            const selectors = selectorsOf(from).filter(
              (selector) => !slot || selector.includes(`[data-slot='${slot}']`),
            );

            axes.push({ name, axis, names, attribute, selectors });
          }
        }
      }
    }
  }
}

const looked = axes.filter(({ name }) => !notLooks.includes(name));

const ruled = ({ attribute, selectors }, value) =>
  selectors.some((selector) => selector.includes(`[data-${attribute}='${value}']`));

test('every value of a variant has its rule, but for the default', () => {
  for (const entry of looked.filter(({ axis }) => axis !== 'tone')) {
    const without = entry.names.filter((value) => !ruled(entry, value));

    assert.ok(without.length <= 1, `${entry.name}: no rule for ${without.join(', ')}`);
  }
});

/* A tone's colours come from tones.css: a part has one rule for every tone but neutral. */
test('every tone a part takes has its rule', () => {
  for (const entry of looked.filter(({ axis }) => axis === 'tone')) {
    const shared = entry.selectors.some((selector) =>
      /\[data-tone\]:not\(|:not\(\[data-tone='neutral'\]\)/.test(selector),
    );
    const without = shared ? [] : entry.names.filter((value) => !ruled(entry, value));

    assert.deepEqual(without, [], entry.name);
  }
});

/*
 * A part writes only what it is given, so one without the attribute has a look too: the slot's own
 * rule, or the rule of one value that takes `:not([data-variant])` along.
 */
test('a part given no variant has the look of one of them', () => {
  const waiting = looked.filter((entry) => {
    const { axis, names, attribute, selectors } = entry;

    if (axis === 'tone' || names.some((value) => !ruled(entry, value))) {
      return false;
    }

    return !selectors.some((selector) => selector.includes(`:not([data-${attribute}])`));
  });

  assert.deepEqual(
    waiting.map(({ name }) => name),
    noDefaultInCss,
  );
});

test('no part writes a variant, a tone or a size it is not given', () => {
  const found = [];

  for (const folder of folders) {
    for (const file of readdirSync(new URL(`${folder}/`, src))) {
      if (
        file.endsWith('.tsx') &&
        /^ *(export function .*)?\b(variant|tone|size) = '/m.test(
          readFileSync(new URL(`${folder}/${file}`, src), 'utf8'),
        )
      ) {
        found.push(`${folder}/${file}`);
      }
    }
  }

  assert.deepEqual(found, defaultsInMarkup);
});
