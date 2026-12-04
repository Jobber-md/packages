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

export default defineConfig({
  ...lintBase,
  // An absolute path, so the packages' configs that spread this one load it too. An app takes it
  // from npm, through @jobber-space/config/oxlint.
  jsPlugins: [new URL('./packages/oxlint-plugin/src/index.ts', import.meta.url).pathname],
  rules: {
    ...lintBase.rules,
    // Types and values from one module are two imports, `import type { X }` and `import { y }`,
    // never `import { type X, y }`: what only TypeScript reads is apart from what the code runs.
    'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
    'typescript/consistent-type-imports': [
      'error',
      { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
    ],
    ...recommended,
    // `window.__uiAgent`, ui-sdk's agent bridge.
    'no-underscore-dangle': ['warn', { allow: ['__uiAgent'] }],
  },
});
