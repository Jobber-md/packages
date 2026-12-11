import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

import {
  colorTokens,
  contrast,
  parseTheme,
  themeToCss,
  themeToStyle,
} from '../dist/theme/index.js';
import { compileCss } from './tailwind.mjs';

/*
 * The theme at run time (`@jobber-space/components/theme`, docs/css-proposal.md 3.10): a theme
 * comes from a user and ends up in CSS, so what isn't a known token with a colour value never
 * gets through; the CSS it gives beats the kit's layer; contrast is APCA's.
 */

/** Parses a theme and collects what it left out. */
function parse(input) {
  const issues = [];
  const theme = parseTheme(input, (issue) => issues.push(issue));

  return { theme, issues, paths: issues.map((issue) => issue.path) };
}

const injections = [
  'red; } body { display: none',
  '#fff;',
  '#fff }',
  'var(--surface)',
  'url(https://example.com/x.png)',
  "url('x')",
  'rgb(0 0 0) } :root { --surface: red',
  'rgb(var(--x) 0 0)',
  'expression(alert(1))',
  'rgb(0 0 0); background: url(x)',
  '</style><script>alert(1)</script>',
  'red',
  'calc(1px + 2px)',
  'rgb(0 0 0 / 1 / 1)',
  'rgb(1,,2,3)',
  'color(xyz 0 0 0)',
  `#${'f'.repeat(200)}`,
  ` ${'rgb(0 0 0)'.padEnd(200, ' ')}x`,
  '',
  42,
  null,
  { toString: () => '#fff' },
];

test('parseTheme lets no injection through, in any colour of a theme', () => {
  for (const value of injections) {
    const { theme, paths } = parse({
      mode: 'advanced',
      seeds: { brand: value },
      light: { surface: value },
      dark: { 'bg-primary': value },
    });

    assert.deepEqual(theme, { mode: 'advanced', seeds: {}, light: {}, dark: {} }, String(value));
    assert.deepEqual(paths, ['seeds.brand', 'light.surface', 'dark.bg-primary'], String(value));
    assert.doesNotMatch(themeToCss(theme), /[;}]\s*[^\n]/, String(value));
  }

  const simple = parse({ mode: 'simple', brand: 'red; } body { display: none' });

  assert.deepEqual(simple.theme, { mode: 'advanced' });
  assert.equal(themeToCss(simple.theme), '');
});

test('parseTheme keeps known tokens and colour values only', () => {
  const { theme, paths } = parse({
    mode: 'advanced',
    seeds: { brand: ' #0F766E ', evil: '#000' },
    // As JSON from a database gives it: `__proto__` an own key of the object.
    light: JSON.parse(
      '{"bg-primary": "oklch(0.7 0.15 180)", "surface": "rgb(250, 250, 250)", "seed-brand": "#000", "not-a-token": "#000", "__proto__": {"surface": "red"}, "constructor": "#000"}',
    ),
    dark: {
      'text-neutral': 'color(display-p3 0.9 0.9 0.9 / 90%)',
      'bg-neutral-subtle': 'rgba(240, 240, 240, 0.085)',
    },
    roundness: 3,
    density: 9,
    script: '<script>',
  });

  assert.deepEqual(theme, {
    mode: 'advanced',
    seeds: { brand: '#0f766e' },
    light: { 'bg-primary': 'oklch(0.7 0.15 180)', surface: 'rgb(250, 250, 250)' },
    dark: {
      'text-neutral': 'color(display-p3 0.9 0.9 0.9 / 90%)',
      'bg-neutral-subtle': 'rgba(240, 240, 240, 0.085)',
    },
    roundness: 3,
  });
  assert.deepEqual(paths, [
    'script',
    'seeds.evil',
    'light.seed-brand',
    'light.not-a-token',
    'light.__proto__',
    'light.constructor',
    'density',
  ]);
  assert.equal(Object.getPrototypeOf(theme.light), Object.prototype);
});

test('parseTheme gives an empty theme for anything that is not one', () => {
  for (const input of [undefined, null, 'theme', [], { mode: 'dark' }, { brand: '#fff' }]) {
    const { theme, paths } = parse(input);

    assert.deepEqual(theme, { mode: 'advanced' });
    assert.deepEqual(paths, ['mode']);
  }
});

test('themeToCss writes :root and a block per scheme, outside layers', () => {
  assert.equal(
    themeToCss(parseTheme({ mode: 'simple', brand: '#0F766E', roundness: 3 })),
    ':root {\n  --seed-brand: #0f766e;\n  --roundness: 3;\n}',
  );

  const css = themeToCss(
    parseTheme({
      mode: 'advanced',
      seeds: { bad: '#b91c1c' },
      light: { 'bg-primary': '#fde047' },
      dark: { surface: '#0a0a0a' },
    }),
  );

  assert.equal(
    css,
    [
      ':root {\n  --seed-bad: #b91c1c;\n}',
      ":root:where(:not([data-color-scheme='dark'], [data-color-scheme='system'])) {\n  --bg-primary: #fde047;\n}",
      "@media (prefers-color-scheme: light) {\n  :root:where([data-color-scheme='system']) {\n    --bg-primary: #fde047;\n  }\n}",
      ":root:where([data-color-scheme='dark']) {\n  --surface: #0a0a0a;\n}",
      "@media (prefers-color-scheme: dark) {\n  :root:where([data-color-scheme='system']) {\n    --surface: #0a0a0a;\n  }\n}",
    ].join('\n\n'),
  );
  assert.doesNotMatch(css, /@layer/);
  assert.equal(themeToCss(parseTheme({ mode: 'advanced' })), '');
});

test('themeToCss writes a token set in both schemes once, as light-dark(light, dark)', () => {
  const css = themeToCss(
    parseTheme({
      mode: 'advanced',
      seeds: { brand: '#0f766e' },
      light: { surface: '#fafafa', 'bg-primary': '#fde047' },
      dark: { surface: '#0a0a0a', 'text-neutral': 'rgb(240 240 240)' },
    }),
  );

  assert.equal(
    css,
    [
      ':root {\n  --seed-brand: #0f766e;\n  --surface: light-dark(#fafafa, #0a0a0a);\n}',
      ":root:where(:not([data-color-scheme='dark'], [data-color-scheme='system'])) {\n  --bg-primary: #fde047;\n}",
      "@media (prefers-color-scheme: light) {\n  :root:where([data-color-scheme='system']) {\n    --bg-primary: #fde047;\n  }\n}",
      ":root:where([data-color-scheme='dark']) {\n  --text-neutral: rgb(240 240 240);\n}",
      "@media (prefers-color-scheme: dark) {\n  :root:where([data-color-scheme='system']) {\n    --text-neutral: rgb(240 240 240);\n  }\n}",
    ].join('\n\n'),
  );
});

test('themeToCss writes nothing but colours, even from a theme cast by hand', () => {
  const css = themeToCss({
    mode: 'advanced',
    seeds: { brand: 'red; } body { display: none' },
    light: { surface: 'url(x)', 'bg-primary}': '#fff', 'bg-primary': '#fde047' },
    roundness: '1; color: red',
  });

  assert.equal(
    css,
    ":root:where(:not([data-color-scheme='dark'], [data-color-scheme='system'])) {\n  --bg-primary: #fde047;\n}\n\n@media (prefers-color-scheme: light) {\n  :root:where([data-color-scheme='system']) {\n    --bg-primary: #fde047;\n  }\n}",
  );
});

test('themeToStyle gives one scheme with the shared variables, for a preview', () => {
  const theme = parseTheme({
    mode: 'advanced',
    seeds: { brand: '#0f766e' },
    light: { surface: '#fafafa' },
    dark: { surface: '#0a0a0a' },
    density: 0.875,
  });

  assert.deepEqual(themeToStyle(theme, 'dark'), {
    '--seed-brand': '#0f766e',
    '--density': '0.875',
    '--surface': '#0a0a0a',
  });
});

const near = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 0.05, `${actual} is not ${expected}`);

test("contrast is APCA's Lc, signed by polarity", () => {
  // APCA 0.0.98G's own reference values.
  near(contrast('#000000', '#ffffff'), 106.04);
  near(contrast('#ffffff', '#000000'), -107.88);
  near(contrast('#888888', '#ffffff'), 63.06);
  near(contrast('#ffffff', '#888888'), -68.54);

  // The neutrals' Lc that themes/default.css writes beside them.
  near(contrast('#171717', '#ffffff'), 104.69);
  near(contrast('#4d4d4d', '#ededed'), 78.46);
  near(contrast('#eeeeee', '#111111'), -96.26);

  // Every syntax reads to the same colour.
  for (const black of ['#000', 'rgb(0, 0, 0)', 'oklch(0 0 0)', 'lab(0 0 0)', 'hsl(0 0% 0%)']) {
    near(contrast(black, 'color(srgb 1 1 1)'), 106.04);
  }

  // A translucent ink over the page, as a chip is: the muted text keeps 75 on it.
  near(contrast('#4d4d4d', 'rgb(23 23 23 / 0.062)', '#f4f4f4'), 74.56);
  assert.equal(contrast('#777', '#777'), 0);
  assert.ok(Number.isNaN(contrast('var(--x)', '#fff')));
});

/** The custom properties every `@layer theme` block of the kit's styles declares. */
async function declaredInThemeLayer() {
  const directory = new URL('../src/styles/', import.meta.url).pathname;
  const files = (await readdir(directory, { recursive: true })).filter((file) =>
    file.endsWith('.css'),
  );
  const declared = new Set();

  for (const file of files) {
    const css = await readFile(join(directory, file), 'utf8');

    for (const start of css.matchAll(/@layer theme\s*\{/g)) {
      let depth = 0;
      let end = start.index;

      for (end = start.index + start[0].length - 1; end < css.length; end += 1) {
        depth += css[end] === '{' ? 1 : css[end] === '}' ? -1 : 0;

        if (depth === 0) {
          break;
        }
      }

      for (const [, name] of css
        .slice(start.index, end)
        .matchAll(/(?:^|[;{\s])--([a-z][\w-]*)\s*:/g)) {
        declared.add(name);
      }
    }
  }

  return declared;
}

/*
 * Colour tokens the kit still declares but doesn't offer to a theme: one app alone needs them,
 * and they are leaving the kit (docs/css-proposal.md, 3.6).
 */
const notOffered = [
  'bg-accent-coral',
  'bg-accent-rose',
  'bg-brand-action',
  'bg-brand-action-hover',
  'focus-on-brand',
  'surface-brand',
  'surface-brand-glow',
  'surface-brand-raised',
  'surface-brand-raised-hover',
  'surface-page-brand',
  'text-on-accent-coral',
  'text-on-accent-rose',
  'text-on-brand',
  'text-on-brand-action',
  'text-on-brand-muted',
];

test("colorTokens names the theme's colour tokens, as its CSS declares them", async () => {
  const declared = await declaredInThemeLayer();
  const names = colorTokens.map((info) => info.name);
  const known = new Set(names);

  assert.equal(known.size, names.length, 'no token is listed twice');
  assert.deepEqual(
    names.filter((name) => !declared.has(name)),
    [],
    'every token is declared in the theme layer',
  );

  const colourish = /^(seed-|surface|text-|bg-|border-|chart-|focus|backdrop|on-media)/;

  assert.deepEqual(
    [...declared].filter(
      (name) => colourish.test(name) && !known.has(name) && !notOffered.includes(name),
    ),
    [],
    'every colour token the theme layer declares is listed, or left out on purpose',
  );

  for (const info of colorTokens) {
    assert.equal(info.kind, info.dependsOn.length > 0 ? 'derived' : 'input', info.name);

    for (const name of [...info.dependsOn, ...info.contrast.map((pair) => pair.on)]) {
      assert.ok(known.has(name), `${info.name} names ${name}, a token`);
    }
  }
});

const root = new URL('..', import.meta.url).pathname;

/** The custom properties a CSS text declares, with their values, comments taken out. */
function declarations(css) {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[a-z][\w-]*)\s*:\s*([^;]*);/g)].map(
    ([, name, value]) => ({ name, value: value.replace(/\s+/g, ' ').trim() }),
  );
}

test('the neutrals are one light-dark(light, dark) each, with no dark block', () => {
  const css = readFileSync(`${root}src/styles/themes/default.css`, 'utf8');

  assert.doesNotMatch(css, /@variant dark|data-color-scheme/);

  const names = declarations(css).map((declaration) => declaration.name);

  assert.equal(new Set(names).size, names.length, 'each token is declared once');

  for (const { name, value } of declarations(css)) {
    if (name.startsWith('--seed-') || name === '--on-media') {
      assert.doesNotMatch(value, /light-dark/, name);
      continue;
    }

    assert.match(value, /light-dark\(/, name);
    // light-dark() takes colours only: a shadow wraps each colour inside it, never itself.
    assert.doesNotMatch(value, /light-dark\([^()]*\d+rem/, name);
  }
});

test('color-scheme sets the scheme on <html> and the seed scopes, as the dark variant does', async () => {
  const css = `@import 'tailwindcss';\n${readFileSync(`${root}src/styles/styles.css`, 'utf8')}`;
  const compiler = await compileCss(css, `${root}src/styles`);
  const built = compiler.build([]).replace(/\s+/g, ' ');

  for (const rule of [
    ':root { color-scheme: light; }',
    ":where(:root, [data-seed-scope])[data-color-scheme='dark'] { color-scheme: dark; }",
    ":where(:root, [data-seed-scope])[data-color-scheme='system'] { color-scheme: light dark; }",
    "[data-seed-scope='light'] { color-scheme: light; }",
  ]) {
    assert.ok(built.includes(rule), rule);
  }

  // The last says light whatever comes before it: a light scope on a dark page stays light.
  assert.ok(
    built.indexOf("[data-seed-scope='light'] { color-scheme") >
      built.indexOf("[data-color-scheme='dark'] { color-scheme"),
  );
  assert.equal(built.match(/[{;] color-scheme:/g).length, 4, 'no other rule sets the scheme');
});
