/*
 * The theme's stylesheets go to dist/styles as they are, beside the compiled components:
 * `@jobber-space/components/theme.css` is dist/styles/theme.css, whose `@source` points Tailwind
 * at the compiled files next to it. format.css stays behind: it is for oxfmt's class sorting.
 * With `--watch` it copies again on every change, for `pnpm dev`.
 */
import { cpSync, mkdirSync, statSync, watch } from 'node:fs';
import { basename } from 'node:path';

const from = new URL('../src/styles/', import.meta.url);
const to = new URL('../dist/styles/', import.meta.url);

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
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, filter: shouldCopy });
}

copy();

if (process.argv.includes('--watch')) {
  watch(from, { recursive: true }, (_event, name) => {
    if (name?.endsWith('.css')) {
      copy();
    }
  });
}
