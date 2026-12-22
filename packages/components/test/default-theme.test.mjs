import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { themeColors } from '../dist/color-scheme/index.js';
import { contrast } from './contrast.mjs';
import { compileCss } from './tailwind.mjs';

const root = new URL('..', import.meta.url).pathname;

/*
 * The theme's default colours (src/styles/themes/default.css), edited by hand: each one holds its
 * contrast, and is written so that the scheme picks its side.
 */

/** The custom properties a CSS text declares, with their values, comments taken out. */
function declarations(css) {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[a-z][\w-]*)\s*:\s*([^;]*);/g)].map(
    ([, name, value]) => ({ name, value: value.replace(/\s+/g, ' ').trim() }),
  );
}

/** A theme's colours by name, in one scheme. */
function colorsOf(scheme) {
  const css = readFileSync(`${root}src/styles/themes/default.css`, 'utf8');

  return Object.fromEntries(
    declarations(css).map(({ name, value }) => {
      const pair = /^light-dark\((.+), (#[\da-f]+|rgb\([^)]*\))\)$/.exec(value);

      return [name.slice(2), pair ? pair[scheme === 'light' ? 1 : 2] : value];
    }),
  );
}

/*
 * What each colour is drawn on, and the least APCA Lc it holds there: 75 for body text, 60 for a
 * label on a fill, 45 for large text, borders and the focus ring.
 */
const thresholds = {
  'text-neutral': {
    surface: 75,
    'surface-page': 75,
    'surface-muted': 75,
    'surface-overlay': 75,
    'bg-highlight': 75,
  },
  'text-neutral-muted': {
    surface: 75,
    'surface-page': 75,
    'surface-muted': 75,
    'bg-neutral-subtle': 75,
  },
  'text-neutral-subtle': { surface: 45, 'surface-page': 45, 'surface-muted': 45 },
  'text-inverse': { 'surface-inverse': 75 },
  'text-on-neutral': { 'bg-neutral': 60 },
  'border-control': { surface: 45 },
  'text-on-primary': { 'bg-primary': 60 },
  'text-primary': { surface: 75, 'surface-page': 75, 'surface-muted': 75, 'bg-primary-subtle': 75 },
  'border-primary': { surface: 45 },
  focus: { surface: 45 },
  'text-on-danger': { 'bg-danger': 60 },
  'text-danger': { surface: 75, 'surface-page': 75, 'surface-muted': 75, 'bg-danger-subtle': 75 },
  'border-danger': { surface: 45 },
  'text-on-success': { 'bg-success': 60 },
  'text-success': { surface: 75, 'surface-page': 75, 'surface-muted': 75, 'bg-success-subtle': 75 },
  'border-success': { surface: 45 },
  'text-on-warning': { 'bg-warning': 60 },
  'text-warning': { surface: 75, 'surface-page': 75, 'surface-muted': 75, 'bg-warning-subtle': 75 },
  'border-warning': { surface: 45 },
  'text-on-info': { 'bg-info': 60 },
  'text-info': { surface: 75, 'surface-page': 75, 'surface-muted': 75, 'bg-info-subtle': 75 },
  'border-info': { surface: 45 },
  'text-on-accent-teal': { 'bg-accent-teal': 75 },
  'bg-accent-teal-strong': { 'surface-page': 45 },
  'text-on-accent-purple': { 'bg-accent-purple': 75 },
  'bg-accent-purple-strong': { 'surface-page': 45 },
  'text-on-accent-blue': { 'bg-accent-blue': 75 },
  'bg-accent-blue-strong': { 'surface-page': 45 },
  'text-on-accent-peach': { 'bg-accent-peach': 75 },
  'bg-accent-peach-strong': { 'surface-page': 45 },
};

test('every default colour holds its contrast, light and dark', () => {
  const failures = [];

  for (const scheme of ['light', 'dark']) {
    const colors = colorsOf(scheme);

    for (const [name, grounds] of Object.entries(thresholds)) {
      for (const [ground, least] of Object.entries(grounds)) {
        // A translucent background (a chip's tint) is laid over the surface.
        const lc = Math.abs(contrast(colors[name], colors[ground], colors.surface));

        // Written so that a colour the parser can't read, NaN, fails too.
        if (!(lc >= least)) {
          failures.push(`${scheme} ${name} on ${ground}: ${lc.toFixed(1)} < ${least}`);
        }
      }
    }
  }

  assert.deepEqual(failures, []);
});

test("contrast is APCA's Lc, signed by polarity", () => {
  const near = (actual, expected) =>
    assert.ok(Math.abs(actual - expected) < 0.05, `${actual} is not ${expected}`);

  // APCA 0.0.98G's own reference values.
  near(contrast('#000000', '#ffffff'), 106.04);
  near(contrast('#ffffff', '#000000'), -107.88);
  near(contrast('#888888', '#ffffff'), 63.06);
  near(contrast('#ffffff', '#888888'), -68.54);

  // A translucent ink over the page, as a chip is.
  near(contrast('#4d4d4d', 'rgb(23 23 23 / 0.062)', '#f4f4f4'), 74.56);
  assert.ok(Number.isNaN(contrast('var(--x)', '#fff')));
});

test("themeColors.page is the page's colour in default.css", () => {
  assert.deepEqual(themeColors.page, {
    light: colorsOf('light')['surface-page'],
    dark: colorsOf('dark')['surface-page'],
  });
});

test('the colours are one light-dark(light, dark) each, with no dark block', () => {
  const css = readFileSync(`${root}src/styles/themes/default.css`, 'utf8');

  assert.doesNotMatch(css, /@variant dark|data-color-scheme=/);

  const names = declarations(css).map((declaration) => declaration.name);

  assert.equal(new Set(names).size, names.length, 'each token is declared once');

  for (const { name, value } of declarations(css)) {
    // A colour the same in both schemes is written once.
    if (!value.startsWith('light-dark(')) {
      assert.doesNotMatch(value, /light-dark/, name);
      continue;
    }

    // light-dark() takes colours only: a shadow wraps each colour inside it, never itself.
    assert.doesNotMatch(value, /light-dark\([^()]*\d+rem/, name);
  }
});

test("color-scheme sets the scheme on <html> and the scopes, as an app's dark variant does", async () => {
  const css = `@import 'tailwindcss';\n${readFileSync(`${root}src/styles/styles.css`, 'utf8')}`;
  const compiler = await compileCss(css, `${root}src/styles`);
  const built = compiler.build([]).replace(/\s+/g, ' ');

  for (const rule of [
    ':root { color-scheme: light; }',
    "[data-color-scheme='dark'] { color-scheme: dark; }",
    "[data-color-scheme='system'] { color-scheme: light dark; }",
    "[data-color-scheme='light'] { color-scheme: light; }",
  ]) {
    assert.ok(built.includes(rule), rule);
  }

  // The last says light whatever comes before it: a light scope on a dark page stays light.
  assert.ok(
    built.indexOf("[data-color-scheme='light'] { color-scheme") >
      built.indexOf("[data-color-scheme='dark'] { color-scheme"),
  );
  assert.equal(built.match(/[{;] color-scheme:/g).length, 4, 'no other rule sets the scheme');
});
