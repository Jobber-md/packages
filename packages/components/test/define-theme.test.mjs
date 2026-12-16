import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  defineTheme,
  generateColors,
  parseTheme,
  themeToCss,
  themeToStyle,
} from '../dist/theme/index.js';

/*
 * An app's own theme (`defineTheme`), and a tenant's laid over it (`base`): what the tenant sets
 * shows whatever the app's colours are, and the rest stays the app's.
 */

/** The custom properties a CSS block declares, by name. */
function variablesOf(css) {
  return Object.fromEntries(
    [...css.matchAll(/(--[a-z][\w-]*): ([^;]*);/g)].map(([, name, value]) => [name, value]),
  );
}

const css = ({ light, dark }) => `light-dark(${light}, ${dark})`;

const simple = (brand) => parseTheme({ mode: 'simple', brand });

test('defineTheme names every mistake at once', () => {
  assert.throws(
    () =>
      defineTheme({
        seeds: { brand: 'blue-ish', main: '#000' },
        light: { 'bg-main': '#000' },
        roundness: 9,
        radius: 2,
        tones: { primary: '#000' },
        scales: { 'radius-md': { light: '#fff', dark: '#000' } },
        components: { 'button-radius': 4, 'card-bg': { light: '#fff' } },
        sizes: {
          button: { md: { height: '3rem' }, 'X L': { height: '3rem' }, '2xl': { height: '' } },
          buttons: {},
          card: 'large',
        },
        tokens: {
          'bg-primary': '#000',
          '--gap-section': '2rem',
          'gap-card': '2rem;',
          'gap-row': { light: '1rem', dark: '2rem' },
          'color-promo': { light: '#fff' },
          'gap-none': '',
        },
      }),
    (error) => {
      for (const path of [
        'seeds.brand: not a colour',
        'seeds.main: not a seed',
        'light.bg-main: not a colour token',
        'roundness: not a number from 0 to 4',
        'radius: not a part of a theme',
        "tones.primary: not a tone's name",
        'scales.radius-md: not a value: a string, one for both schemes',
        'components.button-radius: not a value',
        'components.card-bg: no colour for dark',
        "sizes.button.md: the kit's own size",
        "sizes.button.X L: not a size's name",
        'sizes.button.2xl.height: empty',
        'sizes.buttons: not a family that takes sizes',
        'sizes.card: not a set of values',
        "tokens.bg-primary: the kit's own colour",
        'tokens.--gap-section: not a name',
        'tokens.gap-card: a value alone',
        'tokens.gap-row: light is not a colour',
        'tokens.color-promo: no colour for dark',
        'tokens.gap-none: empty',
      ]) {
        assert.ok(error.message.includes(path), `${path} in ${error.message}`);
      }

      return true;
    },
  );
});

test('what is not a plain object is no theme, instead of one that sets nothing', () => {
  for (const value of [undefined, null, 'blue', [], () => ({}), Promise.resolve({}), new Map()]) {
    assert.throws(() => defineTheme(value), /defineTheme: not a theme/);
  }
});

test('a theme defineTheme returned passes it again, and a quoted `;` is part of a value', () => {
  const theme = defineTheme({
    seeds: { brand: '#3B4FD8' },
    tones: { premium: '#7c3aed' },
    scales: { 'radius-lg': '1rem' },
    components: { 'button-radius': '999px' },
    sizes: { button: { '2xl': { height: '3.5rem' } } },
    tokens: {
      'background-image-dot': 'url(data:image/svg+xml;utf8,x)',
      'font-brand': "'A; B', serif",
      'text-display--line-height': '1.05',
    },
  });

  assert.equal(theme.seeds.brand, '#3b4fd8');
  assert.deepEqual(defineTheme(theme), theme);
});

const app = defineTheme({
  seeds: { brand: '#3b4fd8', ok: '#0f766e' },
  roundness: 3,
  tokens: {
    'color-promo': { light: '#8a5a00', dark: '#ffd27a' },
    'color-hero': ({ seeds }) => `oklch(from ${seeds.brand} 0.3 c h)`,
    'color-plate': ({ colors }) => colors.tint['bg-primary-subtle'],
  },
});

test("a tenant's colour that is the kit's own still shows over the app's", () => {
  const kitBrand = simple('#64748b');

  // Without the base it is what the kit has already, so nothing is written.
  assert.equal(themeToCss(kitBrand), '');
  assert.equal(
    variablesOf(themeToCss(kitBrand, { base: app }))['--bg-primary'],
    css(generateColors('#64748b').fill['bg-primary']),
  );
});

test("what a tenant doesn't set stays the app's, and isn't written again", () => {
  assert.equal(themeToCss(parseTheme({ mode: 'advanced' }), { base: app }), '');
  assert.equal(themeToCss(simple('#3B4FD8'), { base: app }), '');

  const variables = variablesOf(themeToCss(simple('#b91c5c'), { base: app }));

  assert.notEqual(variables['--bg-primary'], undefined);
  assert.equal(variables['--bg-success'], undefined);
  assert.equal(variables['--roundness'], undefined);
});

test("the app's computed tokens follow the tenant, its fixed ones stay", () => {
  const variables = variablesOf(themeToCss(simple('#b91c5c'), { base: app }));

  assert.equal(variables['--color-hero'], 'oklch(from #b91c5c 0.3 c h)');
  assert.equal(
    variables['--color-plate'],
    css(generateColors('#b91c5c').tint['bg-primary-subtle']),
  );
  assert.equal(variables['--color-promo'], undefined);
});

test("a colour the app set by hand gives way where a tenant changes what it's computed from", () => {
  const pinned = defineTheme({
    light: { 'bg-primary': '#123456', 'border-control': '#777777' },
    dark: { 'bg-primary': '#abcdef' },
  });
  const brand = generateColors('#b91c5c');
  const style = themeToStyle(simple('#b91c5c'), 'light', { base: pinned });

  assert.equal(style['--bg-primary'], brand.fill['bg-primary'].light);
  // Computed from the fill, so through it from the brand.
  assert.equal(style['--chart-1'], brand.fill['bg-primary'].light);
  assert.equal(style['--border-control'], '#777777');

  // A colour set in light alone changes nothing in dark.
  const light = parseTheme({ mode: 'advanced', light: { 'bg-primary': '#b91c5c' } });

  assert.equal(themeToStyle(light, 'light', { base: pinned })['--bg-primary'], '#b91c5c');
  assert.equal(themeToStyle(light, 'dark', { base: pinned })['--bg-primary'], '#abcdef');
});

test("themeToStyle with a base gives the app's shape and tokens, one scheme of each", () => {
  const style = themeToStyle(simple('#b91c5c'), 'dark', { base: app });

  assert.equal(style['--roundness'], '3');
  assert.equal(style['--color-promo'], '#ffd27a');
  assert.equal(style['--color-hero'], 'oklch(from #b91c5c 0.3 c h)');
  assert.equal(
    themeToStyle(parseTheme({ mode: 'advanced', roundness: 0 }), 'dark', { base: app })[
      '--roundness'
    ],
    '0',
  );
});

test('a computed token that gives no value names itself', () => {
  const broken = defineTheme({ tokens: { 'color-lost': ({ colors }) => colors.fill.nothing } });

  assert.throws(() => themeToCss(simple('#b91c5c'), { base: broken }), /tokens\.color-lost/);
});

test("a tone of the app's is written for a tenant only where the tenant changes it", () => {
  const toned = defineTheme({ tones: { premium: '#7c3aed', gold: '#b45309' } });

  assert.equal(themeToCss(parseTheme({ mode: 'advanced' }), { base: toned }), '');

  const written = themeToCss(
    parseTheme({ mode: 'advanced', tones: { gold: '#a16207', own: '#0f766e' } }),
    { base: toned },
  );

  assert.doesNotMatch(written, /premium/);
  assert.match(written, /\[data-tone='gold'\] \{/);
  assert.match(written, /\[data-tone='own'\] \{/);
});

test("a tenant's theme leaves the app's scales, components and sizes to the page", () => {
  const styled = defineTheme({
    scales: { 'radius-lg': '1rem' },
    components: { 'button-radius': '999px' },
    sizes: { button: { '2xl': { height: '3.5rem' } } },
  });

  assert.doesNotMatch(
    themeToCss(simple('#b91c5c'), { base: styled }),
    /radius-lg|button-radius|data-size/,
  );
});
