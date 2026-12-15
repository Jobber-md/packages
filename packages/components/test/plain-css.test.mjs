import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const src = new URL('../src/', import.meta.url);

/*
 * The kit's CSS without Tailwind (docs/plain-css-proposal.md, 2.8): a file in plain CSS holds
 * none of Tailwind's syntax, so it builds the same with Tailwind or without it. Every component's
 * file is one, a new component's too; until step 4 the shared looks (`styles/utilities/`) aren't.
 */
const components = readdirSync(new URL('components/', src), { recursive: true })
  .filter((file) => file.endsWith('.css'))
  .map((file) => `components/${file.replaceAll('\\', '/')}`)
  .sort();

const plain = ['styles/base.css', ...components];

/** A file's CSS without its comments, which may name what the code may not hold. */
const code = (file) => readFileSync(new URL(file, src), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const tailwind = /@(apply|utility|theme|variant|custom-variant|source)\b|theme\(|--spacing\(|--tw-/;

test('a file in plain CSS holds nothing of Tailwind', () => {
  assert.ok(components.length > 80);

  for (const file of plain) {
    assert.doesNotMatch(code(file), tailwind, file);
  }
});

test('every plain file is one styles.css imports', () => {
  const imports = code('styles/styles.css');

  for (const file of plain) {
    const path = file.startsWith('styles/') ? file.replace('styles/', './') : `../${file}`;

    assert.ok(imports.includes(`'${path}'`), `styles.css imports ${file}`);
  }
});

/*
 * Tailwind writes `spin` and `pulse` only while something uses `animate-spin` or `animate-pulse`,
 * so an animation a component names must be the kit's own, or it stands still without a word.
 */
test('every animation a component names has its keyframes in the kit', () => {
  const tokens = code('styles/tokens.css');
  const keyframes = new Set([...tokens.matchAll(/@keyframes ([\w-]+)/g)].map(([, name]) => name));
  let checked = 0;

  for (const file of components) {
    for (const [, value] of code(file).matchAll(/\banimation(?:-name)?:\s*([^;]+);/g)) {
      const token = /^var\((--animate-[\w-]+)\)$/.exec(value)?.[1];
      const [name] = (token ? tokens.split(`${token}:`)[1] : value).trim().split(/\s/);

      if (name !== 'none') {
        assert.ok(keyframes.has(name), `${file}: @keyframes ${name}`);
        checked += 1;
      }
    }
  }

  assert.ok(checked > 3);
});

/* The icon strip's rules stand twice (sidebar.css says why), so neither copy may drift. */
test("the sidebar's strip is the same folded by hand and by itself", () => {
  const css = code('components/sidebar/sidebar.css').replace(/\s+/g, ' ');
  const closed = css.indexOf("[data-sidebar='closed']");
  const auto = css.indexOf("[data-sidebar='auto']");

  /* From the condition to the end of its block. */
  const block = (at) => {
    let depth = 0;

    for (let end = css.indexOf('{', at); end < css.length; end += 1) {
      depth += { '{': 1, '}': -1 }[css[end]] ?? 0;

      if (depth === 0) {
        return css.slice(css.indexOf(']', at), end);
      }
    }

    return '';
  };

  assert.ok(closed > 0 && auto > closed && block(closed).length > 500);
  assert.equal(block(auto), block(closed));
});

/*
 * base.css stands in for Tailwind's reset on a page without one. It may touch the kit's parts
 * alone, and it must weigh nothing, or it would win over a rule an app writes for an element.
 */
test("base.css styles the kit's parts alone, with no weight", () => {
  const css = code('styles/base.css').replace(/@layer base \{/, '');
  const selectors = [...css.matchAll(/([^{}]+)\{/g)].flatMap(([, list]) =>
    list
      .trim()
      .split(/,\s*(?![^(]*\))/)
      .map((selector) => selector.trim()),
  );

  assert.ok(selectors.length > 10);

  for (const selector of selectors) {
    assert.match(selector, /^(:where\((?:[^()]|\([^()]*\))*\))+(::[\w-]+)?$/, selector);
    assert.match(selector, /\[data-slot\]/, selector);
  }
});
