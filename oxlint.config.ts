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
 * have their own oxlint.config.ts that spreads this one and adds what their code needs (React,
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

export default defineConfig({
  ...lintBase,
  // An absolute path, so the packages' configs that spread this one load it too. An app takes it
  // from npm, through @jobber-space/config/oxlint.
  jsPlugins: [new URL('./packages/oxlint-plugin/src/index.ts', import.meta.url).pathname],
  rules: {
    ...lintBase.rules,
    ...recommended,
    // `window.__uiAgent`, ui-sdk's agent bridge.
    'no-underscore-dangle': ['warn', { allow: ['__uiAgent'] }],
  },
});
