import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { test } from 'node:test';

/*
 * src/app/tailwind-theme.css is the example of an app's own `@theme` over the kit's tokens, written
 * by hand. A key whose token has a wrong name is no error in CSS, only a utility that draws nothing.
 */
const require = createRequire(import.meta.url);

const { compile } = require('tailwindcss');

const app = new URL('../src/app/', import.meta.url).pathname;

const read = (file) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const css = read(`${app}tailwind-theme.css`);

const [, theme] = /@theme inline reference \{([\s\S]*?)\n\}/.exec(css);

const keys = [...theme.matchAll(/--([\w-]+):\s*var\(--([\w-]+)\);/g)].map(([, key, token]) => ({
  key,
  token,
}));

/** Tailwind with the file alone, and the CSS it builds for the given classes. */
async function build(candidates) {
  const compiler = await compile("@import 'tailwindcss';\n@import './tailwind-theme.css';", {
    base: app,
    loadStylesheet: async (id, from) => {
      const path =
        id === 'tailwindcss' ? require.resolve('tailwindcss/index.css') : resolve(from, id);

      return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
    },
  });

  return compiler.build(candidates).replace(/\s+/g, ' ');
}

test('every key reads a token of the kit or of the playground', () => {
  const styles = new URL('../../../packages/components/src/styles/', import.meta.url).pathname;
  const tokens =
    read(`${styles}tokens.css`) + read(`${styles}themes/default.css`) + read(`${app}tokens.css`);
  const declared = new Set([...tokens.matchAll(/--([a-z][\w-]*)\s*:/g)].map(([, name]) => name));

  assert.ok(keys.length > 150);
  assert.deepEqual(
    keys.filter(({ token }) => !declared.has(token)),
    [],
  );
});

test('a utility reads its token where the element is, and the file declares none', async () => {
  const built = await build([
    'bg-surface',
    'text-primary',
    'border-control',
    'rounded-md',
    'h-control-md',
    'p-surface-lg',
    'duration-fast',
    'bg-hero',
  ]);

  for (const [name, declaration] of [
    ['bg-surface', 'background-color: var(--surface)'],
    ['text-primary', 'color: var(--text-primary)'],
    ['border-control', 'border-color: var(--border-control)'],
    ['rounded-md', 'border-radius: var(--radius-md)'],
    ['h-control-md', 'height: var(--height-control-md)'],
    ['p-surface-lg', 'padding: var(--padding-surface-lg)'],
    ['duration-fast', 'transition-duration: var(--transition-duration-fast)'],
    ['bg-hero', 'background-color: var(--hero)'],
  ]) {
    const rule = new RegExp(`\\.${name} \\{([^}]*)\\}`).exec(built);

    assert.ok(rule?.[1].includes(declaration), name);
  }

  // A key declared on :root would be computed there, and a loop where it is named as its token.
  for (const { key, token } of keys) {
    assert.ok(!built.includes(`--${token}:`), `--${token}`);
    assert.ok(!built.includes(`--${key}:`), `--${key}`);
  }
});

test('the variants and the utilities beside the theme build', async () => {
  const built = await build([
    'dark:bg-surface',
    'sidebar-collapsed:hidden',
    'container',
    'sidebar-glide',
    'pt-safe-4',
  ]);

  assert.match(built, /\.dark\\:bg-surface:where\(\[data-color-scheme='dark'\]/);
  assert.match(built, /\.sidebar-collapsed\\:hidden:where\( ?\[data-sidebar='closed'\]/);
  assert.match(built, /\.sidebar-glide \{ --tw-duration: var\(--transition-duration-slow\)/);
  assert.match(
    built,
    /padding-top: max\(calc\(var\(--spacing\) \* 4\), env\(safe-area-inset-top\)\)/,
  );
  // The kit's width comes after Tailwind's steps by breakpoint, and so wins.
  assert.ok(built.lastIndexOf('75rem + 2 * 2rem') > built.lastIndexOf('max-width: 96rem'));
});
