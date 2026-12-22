import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { componentTokens, generateColors, parseTheme, themeToCss } from '../dist/theme/index.js';
import { componentTokens as read } from '../scripts/component-tokens.mjs';

const css = (file) =>
  readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/* The list is a promise to apps, so it is the CSS's own: nothing in it that no rule reads. */
test('componentTokens is what scripts/component-tokens.mjs reads from the CSS', () => {
  assert.ok(read().length > 100);
  assert.deepEqual(
    componentTokens,
    read(),
    'run `pnpm --filter @jobber-space/components component-tokens` and build',
  );
});

/*
 * One rule for every size: `--button-height-sm`, then `--button-height`, then the theme. A size
 * without its variable for every size, or the other way round, would surprise whoever sets it.
 */
test('a variable of one size has the one of every size behind it', () => {
  const names = new Set(componentTokens.map(({ name }) => name));
  const sized = [...names].filter((name) => /-(xs|sm|md|lg|xl|2xl)$/.test(name));

  assert.ok(sized.length > 50);

  for (const name of sized) {
    const every = name.replace(/-(xs|sm|md|lg|xl|2xl)$/, '');

    assert.ok(names.has(every), `${name} falls back to --${every}`);
  }
});

/*
 * A size of an app's own sets the `--ui-*` variables a family reads, so each must be set on the
 * element for the kit's sizes, and nothing of a size may be read past them.
 */
test('every size of a family goes through one variable each', () => {
  const families = {
    button: 'styles/looks/button.css',
    badge: 'components/badge/badge.css',
    card: 'components/card/card.css',
    input: 'styles/looks/control.css',
    chip: 'components/chip/chip.css',
    'segmented-control-item': 'components/segmented-control/segmented-control.css',
    'tabs-tab': 'components/tabs/tabs.css',
    dialog: 'styles/looks/popup.css',
    table: 'components/table/table.css',
    'table-row': 'components/table/table.css',
    'table-head': 'components/table/table.css',
    'table-cell': 'components/table/table.css',
    'data-list': 'components/data-list/data-list.css',
    'data-list-item': 'components/data-list/data-list.css',
    avatar: 'components/avatar/avatar.css',
    'calendar-day': 'components/calendar/calendar.css',
    'icon-tile': 'components/icon-tile/icon-tile.css',
    'progress-ring': 'components/progress-ring/progress-ring.css',
    status: 'components/status/status.css',
    'status-indicator': 'components/status/status.css',
  };

  for (const [family, file] of Object.entries(families)) {
    const code = css(file);

    // A part's own (`--card-title-font-size-md`) has no size an app adds to.
    const sized = componentTokens
      .filter(({ name, component }) => component === family && name.endsWith('-md'))
      .map(({ name }) => name.slice(family.length + 1, -3));

    assert.ok(sized.length > 0, family);

    for (const property of sized) {
      assert.ok(code.includes(`--ui-${family}-${property}:`), `--ui-${family}-${property} is set`);
    }
  }
});

/*
 * What is chosen (checked, pressed, selected) is one word in every name, before what it sets, so
 * its own hover can follow: `--chip-selected-bg-hover`. `pressed` is a part held down.
 */
test('a chosen part is `selected` in a name, whatever its attribute', () => {
  const names = componentTokens.map(({ name }) => name);

  for (const name of names) {
    assert.doesNotMatch(name, /checked|active|-on-|pressed-/, name);
  }

  for (const component of ['checkbox', 'radio', 'switch', 'chip', 'toggle']) {
    assert.ok(names.includes(`${component}-selected-bg`), component);
  }

  // Where one is: the page shown, the menu's entry for it, a picked row.
  for (const part of [
    'pagination-link',
    'sidebar-item',
    'table-row',
    'popup-item',
    'navigation-menu-item',
    'tree-item',
    'toolbar-item',
    'calendar-day',
    'choice-card',
  ]) {
    assert.ok(names.includes(`${part}-selected-bg`), part);
  }
});

/* Segmented Tabs and a segmented ToggleGroup are drawn as a SegmentedControl: one set of variables. */
test('every segmented part takes its track and its raised segment from --segmented-control-*', () => {
  const track = ['bg', 'radius', 'padding', 'gap'];
  const segment = [
    'radius',
    'text',
    'text-hover',
    'selected-bg',
    'selected-text',
    'selected-shadow',
  ];
  const wanted = {
    'segmented-control/segmented-control.css': [track, segment],
    'tabs/tabs.css': [track, segment],
    'toggle-group/toggle-group.css': [track, []],
    'toggle/toggle.css': [[], segment],
  };

  for (const [file, [ofTrack, ofSegment]] of Object.entries(wanted)) {
    const code = css(`components/${file}`).replace(/\s+/g, ' ');

    for (const name of [...ofTrack, ...ofSegment.map((property) => `item-${property}`)]) {
      assert.ok(code.includes(`--segmented-control-${name},`), `${file} reads ${name}`);
    }
  }
});

/*
 * Every component is set from outside, so a stylesheet that reads no public variable is a component
 * that can't be. This one has nothing of its own to set: a place over a card.
 */
test('every component reads variables an app may set', () => {
  const none = ['link-overlay'];
  const names = new Set(componentTokens.map(({ name }) => name));
  const folder = new URL('../src/components/', import.meta.url);

  const without = readdirSync(folder).filter((component) => {
    // Its own rules and its share of the looks (scripts/looks.mjs).
    const code = [`${component}.css`, `${component}.look.css`]
      .map((name) => new URL(`${component}/${name}`, folder))
      .filter((file) => existsSync(file))
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');

    return (
      code !== '' && ![...code.matchAll(/var\(\s*--([\w-]+),/g)].some(([, name]) => names.has(name))
    );
  });

  assert.deepEqual(without.sort(), none);
});

/* A Diagram's controls are drawn as a Toolbar, and a date typed in a picker as a DateInput. */
test('a part drawn as another component takes its variables', () => {
  const wanted = {
    'diagram/diagram.css': ['toolbar-bg', 'toolbar-radius', 'toolbar-padding'],
    'date-time-picker/date-time-picker.css': ['date-input-segment-radius', 'input-text'],
    'date-picker/date-picker.css': [
      'popup-item-height',
      'popup-item-selected-bg',
      'field-error-text',
    ],
    'otp-input/otp-input.css': ['input-border', 'input-bg', 'input-text'],
    'image-cropper/image-cropper.css': ['slider-track-size', 'slider-thumb-size'],
  };

  for (const [file, parts] of Object.entries(wanted)) {
    const code = css(`components/${file}`).replace(/\s+/g, ' ');

    for (const name of parts) {
      assert.ok(code.includes(`--${name},`), `${file} reads ${name}`);
    }
  }
});

/* The pointer's fill is written after the current link's, or that one would never show it. */
test('a current navigation link still shows the pointer', () => {
  const code = css('components/navigation-menu/navigation-menu.css');
  const link = code.slice(code.indexOf("[data-slot='navigation-menu-link']:not("));

  assert.ok(link.indexOf('--navigation-menu-item-selected-bg') < link.indexOf('&:hover'));
});

/* A private copy is the kit's business: an app reading the list gets the value behind it. */
test('no default names a private variable', () => {
  for (const { name, defaults } of componentTokens) {
    assert.ok(defaults.length > 0, name);
    assert.doesNotMatch(defaults.join(' '), /--ui-/, name);
  }
});

/*
 * A select's list, a menu and the command palette hold the same rows on the same panel, so one set
 * of variables draws them: a component's file sizes a row only by the rows' own variables.
 */
// On one element `--a: var(--b)` and `--b: var(--a)` are a circle, and both are then nothing.
test('the sidebar hands its padding to what is inside, not to the <nav> in the drawer', () => {
  const rules = css('components/sidebar/sidebar.css').matchAll(
    /([^{}]+)\{[^{}]*--sidebar-padding:/g,
  );
  const selectors = [...rules].map(([, selector]) => selector.split(';').at(-1).trim());

  assert.deepEqual(selectors, ["& > :not([data-slot='sidebar'])"]);
});

test('every list in a popup takes its panel from --popup-* and its rows from --popup-item-*', () => {
  const components = new Set(componentTokens.map(({ component }) => component));

  for (const list of ['select', 'combobox', 'autocomplete', 'menu', 'command']) {
    assert.ok(!components.has(`${list}-item`), `${list} has no rows of its own`);
    assert.match(css(`components/${list}/${list}.css`), /--popup-padding,/, list);
  }

  const rows = css('styles/looks/list.css').replace(/\s+/g, ' ');

  for (const slot of ['select', 'combobox', 'autocomplete', 'menu', 'command']) {
    assert.ok(rows.includes(`[data-slot='${slot}-item']`), slot);
  }

  for (const property of ['bg-hover', 'text-hover', 'selected-bg', 'selected-text', 'height']) {
    assert.ok(rows.includes(`--popup-item-${property},`), property);
  }
});

const parts = [
  'bg',
  'bg-hover',
  'bg-pressed',
  'on',
  'text',
  'subtle',
  'subtle-hover',
  'subtle-pressed',
  'border',
];

/* A tone lacking one colour would draw a component without it, with no error. */
test("every tone but neutral sets each of a tone's colours, and an app's the same ones", () => {
  const rules = [...css('styles/tones.css').matchAll(/\[data-tone='([\w-]+)'\][^{]*\{([^}]*)\}/g)];
  const set = (body) => new Set([...body.matchAll(/--tone-([\w-]+):/g)].map(([, part]) => part));

  assert.deepEqual(
    rules.map(([, tone]) => tone),
    ['primary', 'success', 'warning', 'danger', 'info'],
  );

  for (const [, tone, body] of rules) {
    assert.deepEqual(set(body), new Set(parts), tone);
  }

  const theme = { mode: 'advanced', tones: { premium: '#7c3aed' } };

  assert.deepEqual(set(themeToCss(parseTheme(theme))), new Set(parts));
  assert.deepEqual(new Set(Object.keys(generateColors(theme).tones.premium)), new Set(parts));
});

/* Tones are written once: a component naming one of the kit's would leave an app's tone out. */
test('a component reads a tone from its variables, never by its name', () => {
  const toned = [
    'alert',
    'badge',
    'button',
    'code-block',
    'diagram',
    'icon-tile',
    'meter',
    'progress',
    'progress-ring',
    'status',
  ];

  for (const name of toned) {
    const file = name === 'button' ? 'styles/looks/button.css' : `components/${name}/${name}.css`;
    const code = css(file);

    assert.match(code, /var\(--tone-/, name);
    assert.doesNotMatch(
      code.replaceAll("&[data-tone='danger'] {\n      &:focus-visible", ''),
      /data-tone='(primary|success|warning|danger|info)'/,
      name,
    );
  }
});
