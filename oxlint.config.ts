import { defineConfig } from 'oxlint';

import {
  devAgentImportPatterns,
  lintBase,
  recipeImportPatterns,
} from './packages/config/src/oxlint-base.ts';
import recommended from './packages/oxlint-plugin/src/recommended.ts';

/*
 * Shared lint rules: @jobber-space/config's base and the kit's plugin, both from their sources so
 * lint needs no build first, and the kit's own stricter rules. Every package and the playground
 * have their own oxlint.config.ts that spreads `kitBase` and adds what their code needs (React,
 * Next.js). `oxlint` at the root picks the nearest config per file.
 */

export { devAgentImportPatterns, recipeImportPatterns };

/**
 * What the public packages (components, form) never say: an app's words left in a comment or an
 * example. Another language's text (the kit's texts are English, an app passes its own), an
 * internal ticket's id, the design prototype it was drawn from. Their configs turn it on.
 */
export const publicTextRule = [
  'error',
  {
    patterns: [
      {
        pattern: '[\\u0400-\\u04FF]+',
        message: "Text in another language: the kit's texts are English, an app passes its own",
      },
      {
        pattern: '\\b(?!UTF-|ISO-)[A-Z]{2,}-\\d+\\b',
        message: "An internal ticket's id: say what it is about instead",
      },
      {
        pattern: "\\bthe prototype\\b|\\bprototype's\\b",
        flags: 'i',
        message: 'The design prototype: say what the part looks like instead',
      },
    ],
  },
] as const;

/**
 * The kit's rules, which every package's and the playground's oxlint.config.ts spread and add to.
 * Without `options`: oxlint takes those from the root config alone.
 */
export const kitBase = defineConfig({
  ...lintBase,
  // An absolute path, so the packages' configs that spread this one load it too. An app takes it
  // from npm, through @jobber-space/config/oxlint.
  jsPlugins: [new URL('./packages/oxlint-plugin/src/index.ts', import.meta.url).pathname],
  rules: {
    ...lintBase.rules,
    ...recommended,
    // A module re-exports by name: what it offers is written where it is offered.
    'jobber-space/no-export-all': 'error',
    // `window.__uiAgent`, ui-sdk's agent bridge.
    'no-underscore-dangle': ['warn', { allow: ['__uiAgent'] }],
    // node:test's `test()` and `describe()` return a promise that the runner awaits itself.
    'typescript/no-floating-promises': [
      'error',
      {
        allowForKnownSafeCalls: [
          { from: 'package', package: 'node:test', name: ['test', 'it', 'describe', 'suite'] },
        ],
      },
    ],
    // An async handler where React expects one that returns nothing is fine; the rest isn't.
    'typescript/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
    // A switch over a union names every case, unless a `default` says what the rest do.
    'typescript/switch-exhaustiveness-check': [
      'error',
      { considerDefaultExhaustiveForUnions: true, requireDefaultForNonUnion: false },
    ],
    // `as` is written on purpose, where TypeScript can't tell what the code knows: a type in
    // the code says so already, and a warning on each one is noise.
    'typescript/no-unsafe-type-assertion': 'off',
  },
});

export default defineConfig({
  ...kitBase,
  // The rules that read types (no-floating-promises, await-thenable, unbound-method), which the
  // categories turn on, run only with type information: oxlint-tsgolint gives it. A package's
  // types come from its dist, so lint runs after the build (`pnpm check`).
  options: { typeAware: true },
});
