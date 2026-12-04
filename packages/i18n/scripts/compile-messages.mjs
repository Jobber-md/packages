#!/usr/bin/env node
// `i18n-messages`: the compiler of texts (./compiler.mjs) from the command line.
//
//   i18n-messages                       the owner in the current folder (its build and typecheck)
//   i18n-messages --root <folder>       the owner there
//   i18n-messages --workspace           every owner of the workspace (`pnpm messages:lint`)
//   i18n-messages --workspace --watch   every owner, again on every change
//
// A Next app that loads it through `withI18n` of @jobber-space/i18n-next needs none of these.
import { compileMessages, watchMessages } from './compiler.mjs';

/** `--name value` from the command line, or `fallback`. */
function option(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);

  return index === -1 ? fallback : process.argv[index + 1];
}

const options = {
  root: option('root', process.cwd()),
  workspace: process.argv.includes('--workspace'),
};

try {
  if (process.argv.includes('--watch')) {
    watchMessages(options);
  } else {
    console.log(compileMessages(options));
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
