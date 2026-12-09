#!/usr/bin/env node
// `i18n-messages`: the compiler of texts (./compiler.mjs) from the command line.
//
//   i18n-messages                       the owner in the current folder (its build and typecheck)
//   i18n-messages --root <folder>       the owner there
//   i18n-messages --workspace           every owner of the workspace (`pnpm messages:lint`)
//   i18n-messages --workspace --watch   every owner, again on every change
//   i18n-messages --unused              the owner's keys no source names (with --workspace, every
//                                       owner's), and a failure if there are any; writes nothing
//
// A Next app that loads it through `withI18n` of @jobber-space/i18n-next needs none of these.
import { compileMessages, unusedMessages, watchMessages } from './compiler.mjs';

/** `--name value` from the command line, or `fallback`. */
function option(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);

  return index === -1 ? fallback : process.argv[index + 1];
}

const options = {
  root: option('root', process.cwd()),
  workspace: process.argv.includes('--workspace'),
};

/** The keys no source names, a line each under its file, or that there are none. */
function reportUnused() {
  const unused = unusedMessages(options);

  if (unused.length === 0) {
    console.log('i18n-messages: every key is named in a source');
    return;
  }

  const byFile = Map.groupBy(unused, ({ owner, file }) => `${owner}: ${file}`);

  console.error(`i18n-messages: ${unused.length} key(s) no source names`);

  for (const [file, keys] of byFile) {
    console.error(`${file}\n${keys.map(({ key }) => `  ${key}`).join('\n')}`);
  }

  process.exitCode = 1;
}

try {
  if (process.argv.includes('--unused')) {
    if (process.argv.includes('--watch')) {
      throw new Error('i18n-messages: --unused lists the keys once; it has no --watch');
    }

    reportUnused();
  } else if (process.argv.includes('--watch')) {
    watchMessages(options);
  } else {
    console.log(compileMessages(options));
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
