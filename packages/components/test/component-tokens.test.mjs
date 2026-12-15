import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
  const sized = [...names].filter((name) => /-(sm|md|lg|xl)$/.test(name));

  assert.ok(sized.length > 50);

  for (const name of sized) {
    const every = name.replace(/-(sm|md|lg|xl)$/, '');

    assert.ok(names.has(every), `${name} falls back to --${every}`);
  }
});

/*
 * A size of an app's own sets the `--ui-*` variables a family reads, so each must be set on the
 * element for the kit's sizes, and nothing of a size may be read past them.
 */
test('the sizes of buttons, badges, cards and fields go through one variable each', () => {
  const families = {
    button: 'components/button/button.css',
    badge: 'components/badge/badge.css',
    card: 'components/card/card.css',
    input: 'styles/shared/control.css',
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
  const rules = [...css('styles/tones.css').matchAll(/\[data-tone='([\w-]+)'\] \{([^}]*)\}/g)];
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
    const code = css(`components/${name}/${name}.css`);

    assert.match(code, /var\(--tone-/, name);
    assert.doesNotMatch(
      code.replaceAll("&[data-tone='danger'] {\n      &:focus-visible", ''),
      /data-tone='(primary|success|warning|danger|info)'/,
      name,
    );
  }
});
