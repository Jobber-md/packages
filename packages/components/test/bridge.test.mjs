import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { inputs, themeKeys, variants } from '../dist/styles/tokens.js';
import { bridgeCss, cnConfig } from '../scripts/bridge.mjs';
import { compileCss } from './tailwind.mjs';

/*
 * The bridge (docs/plain-css-proposal.md, 2.5): tokens.ts names the kit's tokens for Tailwind,
 * tokens.css and themes/default.css hold their values, and bridge.css, written from the first,
 * makes each utility read one. The three stay the same, and the bridge adds no value of its own.
 */

const styles = new URL('../src/styles/', import.meta.url).pathname;

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');

test('scripts/bridge.mjs gives the committed bridge.css and cn.config.mjs, byte for byte', () => {
  assert.equal(bridgeCss(), read('../src/styles/bridge.css'), 'run `pnpm bridge` after a build');
  assert.equal(cnConfig(), read('../codemod/cn.config.mjs'), 'run `pnpm bridge` after a build');
});

/** The custom properties declared inside a stylesheet's `@layer theme`, comments taken out. */
function declaredInTheme(file) {
  const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
  const start = css.indexOf('@layer theme {');
  let depth = 0;
  let end = start + '@layer theme '.length;

  for (; end < css.length; end += 1) {
    depth += css[end] === '{' ? 1 : css[end] === '}' ? -1 : 0;

    if (depth === 0) {
      break;
    }
  }

  return new Set(
    [...css.slice(start, end).matchAll(/(?:^|[;{\s])--([a-z][\w-]*)\s*:/g)].map(([, name]) => name),
  );
}

test('every token the manifest names is the kit’s, and tokens.css declares none it leaves out', () => {
  const declared = declaredInTheme('../src/styles/tokens.css');
  const colors = declaredInTheme('../src/styles/themes/default.css');
  const keys = themeKeys.map(([key]) => key);

  assert.equal(new Set(keys).size, keys.length, 'no key is listed twice');
  assert.deepEqual(
    themeKeys.filter(([, token]) => !colors.has(token) && !declared.has(token)),
    [],
    'every token is declared in tokens.css or themes/default.css',
  );

  const named = new Set([...themeKeys.map(([, token]) => token), ...inputs]);

  assert.deepEqual(
    [...declared].filter((name) => !named.has(name)),
    [],
    'every token tokens.css declares is in the manifest, or an input',
  );
});

/* The utility that reads a theme namespace, the longest namespace first. */
const utilities = [
  ['background-color', 'bg'],
  ['background-image', 'bg'],
  ['text-color', 'text'],
  ['border-color', 'border'],
  ['outline-color', 'outline'],
  ['ring-color', 'ring'],
  ['transition-duration', 'duration'],
  ['max-height', 'max-h'],
  ['container', 'max-w'],
  ['stroke', 'stroke'],
  ['radius', 'rounded'],
  ['height', 'h'],
  ['size', 'size'],
  ['padding', 'p'],
  ['margin', 'm'],
  ['gap', 'gap'],
  ['shadow', 'shadow'],
  ['font', 'font'],
  ['text', 'text'],
  ['width', 'w'],
  ['ease', 'ease'],
  ['animate', 'animate'],
  ['scale', 'scale'],
  ['opacity', 'opacity'],
];

/** The class of a theme key: `background-color-surface` → `bg-surface`. */
function classOf(key) {
  const [namespace, utility] = utilities.find(([name]) => key.startsWith(`${name}-`)) ?? [];

  assert.ok(namespace, `${key} has a utility in this test`);

  return `${utility}-${key.slice(namespace.length + 1)}`;
}

/** Tailwind with the bridge alone, and the CSS it builds for the given classes. */
async function build(candidates) {
  const compiler = await compileCss(`@import 'tailwindcss';\n@import './bridge.css';`, styles);

  return compiler.build(candidates).replace(/\s+/g, ' ');
}

test('compiled with Tailwind, each key gives its utility, reading the token', async () => {
  // A line height, letter spacing or weight is part of its size's utility, not one of its own.
  const own = themeKeys.filter(([key]) => !key.includes('--'));
  const built = await build(own.map(([key]) => classOf(key)));

  for (const [key, token] of own) {
    const name = classOf(key);
    const rule = built.match(new RegExp(`\\.${name} \\{([^}]*)\\}`));

    assert.ok(rule, `${name} is built`);
    assert.match(rule[1], new RegExp(`var\\(--${token}\\)`), `${name} reads --${token}`);
  }

  // The kit declares every token; the bridge declares none, so `--radius-md: var(--radius-md)`
  // is no loop.
  for (const [, token] of themeKeys) {
    assert.doesNotMatch(built, new RegExp(`--${token}:`), `the bridge declares --${token}`);
  }
});

test('dark: and sidebar-collapsed: give the manifest’s selectors', async () => {
  const built = await build(['dark:bg-surface', 'sidebar-collapsed:hidden']);
  const flat = built.replace(/\s+/g, '');

  for (const [name, rules] of Object.entries(variants)) {
    const element = `.${name}\\:${name === 'dark' ? 'bg-surface' : 'hidden'}`;

    for (const { media, selector } of rules) {
      assert.ok(
        flat.includes(selector.replaceAll('&', element).replace(/\s+/g, '')),
        `${name}: ${selector}`,
      );

      if (media) {
        assert.ok(flat.includes(`@media${media.replace(/\s+/g, '')}`), `${name}: @media ${media}`);
      }
    }
  }
});

/*
 * The looks that stay utilities beside their class (shared/container.css, shared/sidebar.css), since
 * Tailwind's own would win over the class, and the safe-area family, which takes a number.
 */
test('container, sidebar-glide and the safe-area utilities hold beside Tailwind’s own', async () => {
  const built = await build([
    'container',
    'sidebar-glide',
    'transition-[translate]',
    'pt-safe',
    'pt-safe-4',
    'px-safe-2.5',
  ]);

  assert.ok(
    built.lastIndexOf('max-width: calc(75rem + 2 * 2rem)') > built.lastIndexOf('max-width: 96rem'),
    'the kit’s width comes after Tailwind’s steps',
  );
  assert.match(built, /\.sidebar-glide \{ --tw-duration: var\(--transition-duration-slow\)/);
  assert.match(built, /\.pt-safe \{ padding-top: env\(safe-area-inset-top\)/);
  assert.match(
    built,
    /\.pt-safe-4 \{ padding-top: max\(calc\(var\(--spacing\) \* 4\), env\(safe-area-inset-top\)\)/,
  );
  assert.match(built, /padding-left: max\(calc\(var\(--spacing\) \* 2\.5\)/);
});

test('no CSS of the kit reads a key of the bridge, only the tokens', async () => {
  const { execFileSync } = await import('node:child_process');
  const tokens = new Set(themeKeys.map(([, token]) => token));
  // A key the bridge holds by reference is never declared: `var(--border-color-neutral)` is empty.
  const keys = themeKeys.map(([key]) => key).filter((key) => !tokens.has(key));
  const files = execFileSync('git', ['ls-files', 'src/**/*.css'], {
    cwd: new URL('..', import.meta.url).pathname,
    encoding: 'utf8',
  })
    .trim()
    .split('\n');

  const found = files.flatMap((file) =>
    [...read(`../${file}`).matchAll(/\(--([a-z][\w-]*)/g)]
      .filter(([, name]) => keys.includes(name))
      .map(([, name]) => `${file}: --${name}`),
  );

  assert.deepEqual(found, [], 'read the token itself (`--border-neutral`), not the key');
});
