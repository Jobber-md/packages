import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

import {
  colorTokens,
  contrast,
  generateColors,
  parseTheme,
  themeToCss,
  themeToStyle,
} from '../dist/theme/index.js';
import { compileCss } from './tailwind.mjs';

const root = new URL('..', import.meta.url).pathname;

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

test("parseTheme keeps the neutral seed and an app's own tones, by a name a selector can hold", () => {
  const { theme, paths } = parse({
    mode: 'advanced',
    seeds: { neutral: '#64748B' },
    tones: {
      brand: ' #E11D48 ',
      'sea-2': 'oklch(0.6 0.1 200)',
      primary: '#000',
      Brand: '#000',
      "x'] {": '#000',
      bad: 'red; }',
    },
  });

  assert.deepEqual(theme, {
    mode: 'advanced',
    seeds: { neutral: '#64748b' },
    tones: { brand: '#e11d48', 'sea-2': 'oklch(0.6 0.1 200)' },
  });
  assert.deepEqual(paths, ['tones.primary', 'tones.Brand', "tones.x'] {", 'tones.bad']);
  assert.deepEqual(parse({ mode: 'advanced', tones: [] }).paths, ['tones']);
});

test('parseTheme gives an empty theme for anything that is not one', () => {
  for (const input of [undefined, null, 'theme', [], { mode: 'dark' }, { brand: '#fff' }]) {
    const { theme, paths } = parse(input);

    assert.deepEqual(theme, { mode: 'advanced' });
    assert.deepEqual(paths, ['mode']);
  }
});

/** The custom properties a CSS block declares, by name. */
function variablesOf(css) {
  return Object.fromEntries(
    [...css.matchAll(/(--[a-z][\w-]*): ([^;]*);/g)].map(([, name, value]) => [name, value]),
  );
}

test('themeToCss writes what differs from the kit, on :root and the scopes, outside layers', () => {
  assert.equal(themeToCss(parseTheme({ mode: 'advanced' })), '');
  assert.equal(
    themeToCss(parseTheme({ mode: 'advanced', roundness: 3 })),
    ':root,\n[data-color-scheme] {\n  --roundness: 3;\n}',
  );

  const css = themeToCss(parseTheme({ mode: 'simple', brand: '#0F766E' }));
  const variables = variablesOf(css);
  const colors = generateColors('#0f766e');

  assert.match(css, /^:root,\n\[data-color-scheme\] \{\n/);
  assert.doesNotMatch(css, /@layer|--seed-/);
  assert.equal(
    variables['--bg-primary'],
    `light-dark(${colors.fill['bg-primary'].light}, ${colors.fill['bg-primary'].dark})`,
  );
  assert.equal(variables['--chart-1'], variables['--bg-primary']);
  // What the brand doesn't move stays the kit's, and isn't written again.
  assert.equal(variables['--surface'], undefined);
  assert.equal(variables['--bg-danger'], undefined);
});

test('themeToCss follows a colour set by hand to what is computed from it', () => {
  const css = themeToCss(
    parseTheme({
      mode: 'advanced',
      light: { 'bg-primary': '#fde047' },
      dark: { surface: '#0a0a0a' },
    }),
  );
  const variables = variablesOf(css);

  assert.match(variables['--bg-primary'], /^light-dark\(#fde047, #/);
  // A light fill takes a black label, and its states move from it.
  assert.match(variables['--text-on-primary'], /^(light-dark\()?#000000/);
  assert.notEqual(variables['--bg-primary-hover'], undefined);
  assert.match(variables['--surface'], /^light-dark\(#ffffff, #0a0a0a\)$/);
  assert.match(variables['--text-on-neutral'], /#0a0a0a\)$/);
});

test("themeToCss writes a rule for each of an app's own tones", () => {
  const css = themeToCss(parseTheme({ mode: 'advanced', tones: { brand: '#e11d48' } }));
  const rule = css.slice(css.indexOf("[data-tone='brand']"));
  const { tones } = generateColors({ mode: 'advanced', tones: { brand: '#e11d48' } });

  assert.ok(css.startsWith("[data-tone='brand'] {\n"), css);
  assert.equal(
    variablesOf(rule)['--tone-bg'],
    `light-dark(${tones.brand.bg.light}, ${tones.brand.bg.dark})`,
  );
  assert.deepEqual(Object.keys(variablesOf(rule)), [
    '--tone-subtle',
    '--tone-subtle-hover',
    '--tone-subtle-pressed',
    '--tone-bg',
    '--tone-bg-hover',
    '--tone-bg-pressed',
    '--tone-on',
    '--tone-border',
    '--tone-text',
  ]);
});

test('themeToCss writes nothing but colours, even from a theme cast by hand', () => {
  const css = themeToCss({
    mode: 'advanced',
    seeds: { brand: 'red; } body { display: none' },
    light: { surface: 'url(x)', 'bg-primary}': '#fff', 'bg-primary': '#fde047' },
    tones: { "x'] { } body { display: none } [a='": '#e11d48', ok: 'red; }' },
    roundness: '1; color: red',
  });

  assert.doesNotMatch(css, /display|url|red;|\[a=/);
  assert.match(variablesOf(css)['--bg-primary'], /^light-dark\(#fde047, /);
});

test('themeToStyle gives every colour of one scheme with the shape, for a preview', () => {
  const theme = parseTheme({
    mode: 'advanced',
    seeds: { brand: '#0f766e' },
    light: { surface: '#fafafa' },
    dark: { surface: '#0a0a0a' },
    density: 0.875,
  });
  const style = themeToStyle(theme, 'dark');
  const colors = generateColors(theme);

  assert.equal(style['--density'], '0.875');
  assert.equal(style['--surface'], '#0a0a0a');
  assert.equal(style['--bg-primary'], colors.fill['bg-primary'].dark);
  assert.equal(
    Object.keys(style).length,
    1 +
      Object.values(colors).flatMap((group) => Object.keys(group)).length -
      Object.keys(colors.tones).length,
  );
});

/** A small generator of the same random numbers on every run. */
function random(seed) {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;

    return state / 2 ** 32;
  };
}

function randomColor(next) {
  const hex = () =>
    Math.floor(next() * 256)
      .toString(16)
      .padStart(2, '0');

  return `#${hex()}${hex()}${hex()}`;
}

/** Every token of the colours, by name, in one scheme. */
function flat(colors, scheme) {
  return Object.fromEntries(
    Object.entries(colors)
      .filter(([group]) => group !== 'tones')
      .flatMap(([, values]) =>
        Object.entries(values).map(([name, value]) => [name, value[scheme]]),
      ),
  );
}

test("generateColors holds every threshold colorTokens names, for any company's colour", () => {
  const next = random(7);
  const failures = [];

  for (let run = 0; run < 300; run += 1) {
    const seeds = { brand: randomColor(next) };

    // A third of the themes take a tinted neutral too, and another third states of their own.
    if (run % 3 === 0) {
      seeds.neutral = randomColor(next);
    }

    if (run % 3 === 1) {
      Object.assign(seeds, {
        ok: randomColor(next),
        bad: randomColor(next),
        warn: randomColor(next),
        info: randomColor(next),
      });
    }

    const colors = generateColors({ mode: 'advanced', seeds });

    for (const scheme of ['light', 'dark']) {
      const values = flat(colors, scheme);

      for (const info of colorTokens) {
        for (const pair of info.contrast) {
          // A translucent background (a chip's tint) is laid over the surface.
          const lc = Math.abs(contrast(values[info.name], values[pair.on], values.surface));

          if (lc < pair.lc) {
            failures.push(
              `${JSON.stringify(seeds)} ${scheme} ${info.name} on ${pair.on}: ${lc.toFixed(1)} < ${pair.lc}`,
            );
          }
        }
      }
    }
  }

  assert.deepEqual(failures.slice(0, 10), []);
});

test("generateColors computes an app's tone as the roles are, to the same thresholds", () => {
  const next = random(11);

  for (let run = 0; run < 100; run += 1) {
    const seed = randomColor(next);
    const colors = generateColors({ mode: 'advanced', tones: { brand: seed } });

    for (const scheme of ['light', 'dark']) {
      const values = flat(colors, scheme);
      const tone = Object.fromEntries(
        Object.entries(colors.tones.brand).map(([part, value]) => [part, value[scheme]]),
      );

      assert.ok(Math.abs(contrast(tone.on, tone.bg)) >= 60, `${seed} ${scheme} label`);

      for (const ground of [
        values.surface,
        values['surface-page'],
        values['surface-muted'],
        tone.subtle,
      ]) {
        assert.ok(
          Math.abs(contrast(tone.text, ground)) >= 75,
          `${seed} ${scheme} text on ${ground}`,
        );
      }

      for (const ground of [values.surface, values['surface-page'], values['surface-muted']]) {
        assert.ok(Math.abs(contrast(tone.bg, ground)) >= 45, `${seed} ${scheme} edge on ${ground}`);
      }
    }
  }
});

test('generateColors keeps a seed that already holds its thresholds', () => {
  const colors = generateColors('#3d63dd');

  assert.equal(colors.fill['bg-primary'].light, '#3d63dd');
  assert.equal(
    colors.fill['bg-primary'].light,
    generateColors({ mode: 'simple', brand: '#3D63DD' }).fill['bg-primary'].light,
  );
  assert.deepEqual(generateColors('not a colour'), generateColors());
});

test('themes/default.css is generateColors() for the kit seeds, as the script writes it', async () => {
  const { defaultThemeCss } = await import('../scripts/default-theme.mjs');

  assert.equal(
    readFileSync(`${root}src/styles/themes/default.css`, 'utf8'),
    defaultThemeCss(),
    'run `pnpm --filter @jobber-space/components default-theme` after changing the generator',
  );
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
  // A seed is an input of generateColors, not a custom property.
  assert.deepEqual(
    names.filter((name) => !name.startsWith('seed-') && !declared.has(name)),
    [],
    'every token is declared in the theme layer',
  );

  const colourish = /^(surface|text-|bg-|border-|chart-|focus|backdrop|on-media)/;
  // The type's sizes (`--text-md`) are tokens.css's, not colours: test/bridge.test.mjs holds them.
  const tokensCss = readFileSync(`${root}src/styles/tokens.css`, 'utf8');
  const sizes = new Set([...declared].filter((name) => tokensCss.includes(`--${name}:`)));

  assert.deepEqual(
    [...declared].filter(
      (name) =>
        colourish.test(name) && !known.has(name) && !notOffered.includes(name) && !sizes.has(name),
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

/** The custom properties a CSS text declares, with their values, comments taken out. */
function declarations(css) {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[a-z][\w-]*)\s*:\s*([^;]*);/g)].map(
    ([, name, value]) => ({ name, value: value.replace(/\s+/g, ' ').trim() }),
  );
}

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

test('color-scheme sets the scheme on <html> and the scopes, as the dark variant does', async () => {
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
