import type { OxlintConfig } from 'oxlint';

/*
 * The shared lint rules without the kit's plugin: for a project with no @jobber-space/components,
 * and for the kit itself, which loads its plugin from source. `@jobber-space/config/oxlint` adds
 * the plugin. A project's config spreads one of them and adds what its code needs (React, Next.js,
 * Node); merging is explicit, rather than `extends`, whose inheritance rules oxlint keeps changing.
 */

/**
 * A component's recipe (`@jobber-space/components/<component>/styles`) is for the kit's
 * playground alone, which reads the variants off it for its controls. An app takes the part, with
 * `render`.
 */
export const recipeImportPatterns = [
  {
    group: ['@jobber-space/components/*/styles'],
    message:
      'A recipe stays with the kit: take the part, with `render` for another element (`<Button render={<Link href="…" />}>`). Only the playground reads the recipes, for its controls.',
  },
];

/**
 * ui-sdk's agent bridge is for `next dev` only: one file of the app imports it (src/lib/dev-agent.ts),
 * and next.config.ts injects that file in the dev server's phase alone.
 */
export const devAgentImportPatterns = [
  {
    group: ['@jobber-space/components/dev-agent', '@ui-sdk/*/agent'],
    message:
      'The agent bridge is for next dev only: only src/lib/dev-agent.ts imports it, and next.config.ts injects that file in the dev phase. Never in a production bundle.',
  },
];

export const lintBase = {
  plugins: ['typescript', 'unicorn', 'oxc', 'import'],
  categories: {
    correctness: 'error',
    suspicious: 'warn',
  },
  env: {
    builtin: true,
  },
  rules: {
    // A project's config that sets its own patterns repeats these beside them.
    'no-restricted-imports': ['error', { patterns: recipeImportPatterns }],
    // No one-line ifs: every if/else/for/while body is a block.
    curly: ['error', 'all'],
    // `import { type X } from …` leaves an empty import in the JS (verbatimModuleSyntax), which
    // brings the module along. Every name a type: `import type { X }`.
    'typescript/no-import-type-side-effects': 'error',
    // Types and values from one module are two imports, `import type { X }` and `import { y }`,
    // never `import { type X, y }`: what only TypeScript reads is apart from what the code runs.
    // Exports the same way: `jobber-space/separate-type-exports` (@jobber-space/oxlint-plugin).
    'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
    'typescript/consistent-type-imports': [
      'error',
      { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
    ],
  },
  ignorePatterns: [
    '.agents/**',
    '.claude/skills/**',
    '**/dist/**',
    '**/.next/**',
    '**/cn-tables.ts',
    '**/next-env.d.ts',
  ],
} satisfies OxlintConfig;
