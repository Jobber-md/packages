#!/usr/bin/env node
/*
 * `jobber-theme`: an app's theme.config.ts as the CSS it imports (./theme-files.mjs), before its
 * bundler starts.
 *
 *   jobber-theme                   theme.config.ts here → .theme/
 *   jobber-theme --config <file>   another config
 *   jobber-theme --out <folder>    another folder
 *   jobber-theme --watch           again on every change of the config and of what it imports
 *   jobber-theme --check           writes nothing, fails if the files aren't what it would write
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { writeTheme } from './theme-files.mjs';

/*
 * Node's own watch mode runs the command again: it follows the config's imports too, and each run
 * is a new process, so no module of the last one is left in memory.
 */
function watch(args) {
  const child = spawn(
    process.execPath,
    ['--watch', '--watch-preserve-output', fileURLToPath(import.meta.url), ...args],
    { stdio: 'inherit' },
  );

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => child.kill(signal));
  }

  child.on('exit', (code) => {
    process.exitCode = code ?? 0;
  });
}

async function run({ config, out, check }) {
  const changed = await writeTheme({ config, out, check });

  if (check && changed.length > 0) {
    throw new Error(`${changed.join(', ')}: not up to date, run \`jobber-theme\``);
  }

  console.log(
    `jobber-theme: ${changed.length === 0 ? 'up to date' : `wrote ${changed.join(', ')}`}`,
  );
}

try {
  const { values } = parseArgs({
    options: {
      config: { type: 'string' },
      out: { type: 'string', default: '.theme' },
      watch: { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
    },
  });

  if (values.watch && values.check) {
    throw new Error('--check looks once; it has no --watch');
  }

  if (values.watch) {
    watch(process.argv.slice(2).filter((arg) => arg !== '--watch'));
  } else {
    await run(values);
  }
} catch (error) {
  console.error(`jobber-theme: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
