import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

/*
 * Tailwind's own `compile`, as the CSS tests need it: `tailwindcss` is the stylesheet of
 * Tailwind itself, any other `@import` a file beside the one importing it. That is all styles.css
 * imports, so the tests don't need `@tailwindcss/node` for a resolver.
 */
const require = createRequire(import.meta.url);

const { compile } = require('tailwindcss');

async function loadStylesheet(id, from) {
  const path = id === 'tailwindcss' ? require.resolve('tailwindcss/index.css') : resolve(from, id);

  return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
}

/** The given CSS compiled, its `@import`s read from `base`. */
export function compileCss(css, base) {
  return compile(css, { base, loadStylesheet });
}
