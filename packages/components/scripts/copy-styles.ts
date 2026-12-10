/*
 * The stylesheets go to dist as they are, beside the compiled components: the theme's
 * (src/styles → dist/styles) and each component's own (src/components/<name>/<name>.css →
 * dist/components/<name>/), which theme.css imports by the same relative path in both trees.
 * `@jobber-space/components/theme.css` is dist/styles/theme.css, whose `@source` points Tailwind
 * at the compiled files next to it. format.css stays behind: it is for oxfmt's class sorting.
 * With `--watch` it copies again on every change, for `pnpm dev`.
 */
import { cpSync, mkdirSync, statSync, watch } from 'node:fs';
import { basename } from 'node:path';

const trees = [
  {
    from: new URL('../src/styles/', import.meta.url),
    to: new URL('../dist/styles/', import.meta.url),
  },
  {
    from: new URL('../src/components/', import.meta.url),
    to: new URL('../dist/components/', import.meta.url),
  },
];

/*
 * The filter gets the absolute path, so it asks the file system whether it's a folder and looks at
 * the name alone: a dot higher up the path (a checkout under `.claude/worktrees/…`) must not leave
 * the folders out.
 */
function shouldCopy(source: string) {
  if (statSync(source).isDirectory()) {
    return true;
  }

  const name = basename(source);

  return name.endsWith('.css') && name !== 'format.css';
}

function copy() {
  for (const { from, to } of trees) {
    mkdirSync(to, { recursive: true });
    cpSync(from, to, { recursive: true, filter: shouldCopy });
  }
}

copy();

if (process.argv.includes('--watch')) {
  for (const { from } of trees) {
    watch(from, { recursive: true }, (_event, name) => {
      if (name?.endsWith('.css')) {
        copy();
      }
    });
  }
}
