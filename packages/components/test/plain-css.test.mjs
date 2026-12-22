import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { compileCss } from './tailwind.mjs';

const src = new URL('../src/', import.meta.url);

/*
 * The kit's CSS without Tailwind (docs/plain-css-proposal.md, 2.8): a file in plain CSS holds
 * none of Tailwind's syntax, so it builds the same with Tailwind or without it. Every component's
 * file and every shared look's is one, a new one's too. bridge.css alone is Tailwind's, with
 * tailwind.css and format.css, which import it.
 */
const filesIn = (folder) =>
  readdirSync(new URL(`${folder}/`, src), { recursive: true })
    .filter((file) => file.endsWith('.css'))
    .map((file) => `${folder}/${file.replaceAll('\\', '/')}`)
    .sort();

const components = filesIn('components');

const bridged = ['styles/bridge.css', 'styles/format.css', 'styles/tailwind.css'];

const styles = filesIn('styles').filter((file) => !bridged.includes(file));

const shared = styles.filter((file) => file.startsWith('styles/shared/'));

const plain = [...styles, ...components];

/** A file's CSS without its comments, which may name what the code may not hold. */
const code = (file) => readFileSync(new URL(file, src), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const tailwind = /@(apply|utility|theme|variant|custom-variant|source)\b|theme\(|--spacing\(|--tw-/;

test('a file in plain CSS holds nothing of Tailwind', () => {
  assert.ok(components.length > 80 && shared.length > 10);

  for (const file of plain) {
    assert.doesNotMatch(code(file), tailwind, file);
  }
});

test('every plain file is one styles.css imports', () => {
  const imports = code('styles/styles.css') + code('styles/foundation.css');
  const looks = code('styles/shared/index.css');

  for (const file of plain) {
    // A look's source is read by scripts/looks.mjs alone, and a component's share by its own file.
    if (
      ['styles/styles.css', 'styles/foundation.css'].includes(file) ||
      file.startsWith('styles/looks/') ||
      file.endsWith('.look.css')
    ) {
      continue;
    }

    const path = file.startsWith('styles/') ? file.replace('styles/', './') : `../${file}`;
    const look = file.replace('styles/shared/', './');

    assert.ok(
      imports.includes(`'${path}'`) || looks.includes(`'${look}'`),
      `styles.css or foundation.css imports ${file}`,
    );
  }
});

/*
 * An app without Tailwind gets nothing of its syntax, and one with it gets the bridge: without the
 * bridge `bg-surface` would build nothing, with no error.
 */
test('styles.css leaves the bridge to tailwind.css, and orders the layers first', () => {
  const imports = (file) => [...code(file).matchAll(/@import '([^']+)';/g)].map(([, id]) => id);

  assert.deepEqual(imports('styles/tailwind.css'), ['./styles.css', './bridge.css']);
  assert.ok(!imports('styles/styles.css').some((id) => /bridge|tailwind/.test(id)));

  // styles.css through foundation.css, its first import.
  assert.equal(imports('styles/styles.css')[0], './foundation.css');

  for (const file of ['styles/foundation.css', 'styles/required.css']) {
    assert.match(code(file).trim(), /^@layer theme, base, components, utilities;/, file);
  }
});

/** The classes of the shared looks. */
const classes = [
  ...new Set(
    shared.flatMap((file) =>
      [...code(file).matchAll(/\.([a-z][\w-]*)(?=[\s,:{])/g)].map(([, name]) => name),
    ),
  ),
].filter((name) => !['selectedCell'].includes(name));

/*
 * A look is a class a layer below Tailwind's utilities, so one of Tailwind's own by the same name
 * would win over it. Two are known: `container`, which the bridge offers as a utility too, and
 * `scrollbar-none`, whose one declaration in Tailwind is the look's own.
 */
test("no shared look has a name of Tailwind's own, but the two that allow for it", async () => {
  const compiler = await compileCss("@import 'tailwindcss';", new URL('styles/', src).pathname);
  const built = compiler.build(classes);

  assert.ok(classes.length > 40);
  assert.deepEqual(classes.filter((name) => new RegExp(`\\.${name}[\\s[{:]`).test(built)).sort(), [
    'container',
    'scrollbar-none',
  ]);
});

/* The README's table of looks is the promise to apps: each name is a class that is there. */
test('every shared look the README names is a class', () => {
  const readme = readFileSync(new URL('../README.md', src), 'utf8');
  const table = readme.split('## Shared looks')[1].split('\n## ')[0];
  const rows = table.split('\n').filter((line) => line.startsWith('| `'));
  const named = rows.flatMap((row) =>
    [...row.split('|')[1].matchAll(/`([\w-]+)`/g)].map(([, name]) => name),
  );

  assert.ok(named.length > 12);
  assert.deepEqual(
    named.filter((name) => !classes.includes(name)),
    [],
  );
});

/*
 * Tailwind writes `spin` and `pulse` only while something uses `animate-spin` or `animate-pulse`,
 * so an animation a component names must be the kit's own, or it stands still without a word.
 */
test('every animation a component names has its keyframes in the kit', () => {
  const tokens = code('styles/tokens.css');
  const css = styles.map(code).join('\n');
  const keyframes = new Set([...css.matchAll(/@keyframes ([\w-]+)/g)].map(([, name]) => name));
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
    assert.ok(selector.includes('[data-slot]') || /^:where\(\s*\./.test(selector), selector);
  }
});

/*
 * A look on an app's own element has no `data-slot`, so base.css names the looks whose numbers
 * count the padding and the border in: without Tailwind's reset they would come out larger.
 */
test('base.css gives every look that sets a size its box', () => {
  const list = /:where\(([^)]*)\)\s*\{\s*box-sizing/.exec(code('styles/base.css'))[1];
  const boxed = [...list.matchAll(/\.([\w-]+)/g)].map(([, name]) => name);

  const sized = new Set();

  for (const file of shared.filter((name) => !name.endsWith('/prose.css'))) {
    for (const [, selector, body] of code(file).matchAll(/([^{};]*)\{(?=([^{}]*))/g)) {
      // A pseudo-element's size is its own, not the element's.
      if (/::[\w-]+\s*$/.test(selector)) {
        continue;
      }

      if (/(?<![\w-])(padding|border|((min|max)-)?(width|height))[\w-]*\s*:/.test(body)) {
        for (const [, name] of selector.matchAll(/(?<=^|[\s,(])\.([a-z][\w-]*)/g)) {
          sized.add(name);
        }
      }
    }
  }

  assert.ok(sized.size > 15);
  assert.deepEqual(new Set(boxed), sized);
});

/*
 * required.css is all an app with a look of its own takes from the kit, so it can lean on nothing
 * of the theme's, and whatever that app writes must win over it.
 */
test('required.css reads no token, weighs nothing and holds no colour', () => {
  const css = code('styles/required.css');

  // `--ui-*` are a part's own, a ring's arcs, which its TSX writes on them; the others are what
  // ui-sdk measures and writes on the element: a popup's room, the chosen segment's box. A part may have a colour in its name, not in its rules.
  assert.doesNotMatch(
    css.replace(/\[data-slot='[\w-]+'\]/g, ''),
    /var\((?!--ui-|--available-|--segmented-control-indicator-)|color|background|border(?!-box)|font|shadow/,
  );

  for (const [, list] of css.matchAll(/([^{};]+)\{/g)) {
    const selector = list.trim();

    if (!selector.startsWith('@')) {
      assert.match(selector, /^:where\([\s\S]*\)(::before|::after)?$/, selector);
    }
  }
});
