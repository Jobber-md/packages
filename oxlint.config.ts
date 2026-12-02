import { defineConfig } from 'oxlint';

import recommended from './packages/oxlint-plugin/src/recommended.ts';

/*
 * Shared lint rules. Every package and the playground have their own oxlint.config.ts that
 * spreads this one and adds what their code needs (React, Next.js). Merging is explicit
 * (spread) rather than `extends`, whose inheritance rules oxlint keeps changing. `oxlint` at
 * the root picks the nearest config per file.
 */

/**
 * ui-sdk's agent bridge is for `next dev` only: the playground's src/lib/dev-agent.ts imports
 * it, and next.config.ts injects that file in the dev server's phase alone.
 */
export const devAgentImportPatterns = [
  {
    group: ['@jobber-space/components/dev-agent', '@ui-sdk/*/agent'],
    message:
      'The agent bridge is for next dev only: only src/lib/dev-agent.ts imports it, and next.config.ts injects that file in the dev phase. Never in a production bundle.',
  },
];

/**
 * A component's recipe (`@jobber-space/components/<component>/styles`) is for the playground
 * alone, which reads the variants off it for its controls. An app takes the part, with `render`.
 */
export const recipeImportPatterns = [
  {
    group: ['@jobber-space/components/*/styles'],
    message:
      'A recipe stays with the kit: take the part, with `render` for another element (`<Button render={<Link href="…" />}>`). Only the playground reads the recipes, for its controls.',
  },
];

export default defineConfig({
  plugins: ['typescript', 'unicorn', 'oxc', 'import'],
  // The kit's own plugin from its source, so lint needs no build first; an absolute path, so the
  // packages' configs that spread this one load it too. An app takes it from npm by its name.
  jsPlugins: [new URL('./packages/oxlint-plugin/src/index.ts', import.meta.url).pathname],
  categories: {
    correctness: 'error',
    suspicious: 'warn',
  },
  env: {
    builtin: true,
  },
  rules: {
    'no-restricted-imports': ['error', { patterns: recipeImportPatterns }],
    // No one-line ifs: every if/else/for/while body is a block.
    curly: ['error', 'all'],
    // `import { type X } from …` leaves an empty import in the JS (verbatimModuleSyntax), which
    // brings the module along. Every name a type: `import type { X }`.
    'typescript/no-import-type-side-effects': 'error',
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
  ignorePatterns: [
    '.agents/**',
    '.claude/skills/**',
    '**/dist/**',
    '**/.next/**',
    '**/cn-tables.ts',
    '**/next-env.d.ts',
  ],
});
