/*
 * The theme's stylesheets go to dist/styles as they are, beside the compiled components:
 * `@jobber-space/components/theme.css` is dist/styles/theme.css, whose `@source` points Tailwind
 * at the compiled files next to it. format.css stays behind: it is for oxfmt's class sorting.
 * With `--watch` it copies again on every change, for `pnpm dev`.
 */
import { cpSync, mkdirSync, watch } from 'node:fs';

const from = new URL('../src/styles/', import.meta.url);
const to = new URL('../dist/styles/', import.meta.url);

function copy() {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, {
    recursive: true,
    filter: (source) =>
      !source.endsWith('format.css') && (!source.includes('.') || source.endsWith('.css')),
  });
}

copy();

if (process.argv.includes('--watch')) {
  watch(from, { recursive: true }, (_event, name) => {
    if (name?.endsWith('.css')) {
      copy();
    }
  });
}
