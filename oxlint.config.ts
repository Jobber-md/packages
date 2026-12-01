import { defineConfig } from 'oxlint';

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
  // An absolute path, so the packages' configs that spread this one load it too.
  jsPlugins: [new URL('./tooling/oxlint/repo-plugin.ts', import.meta.url).pathname],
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
    // Colours only through the theme's semantic tokens.
    'repo/no-arbitrary-color': 'error',
    // A length the scale has is written from it: max-w-270, not max-w-[67.5rem].
    'repo/no-arbitrary-scale-value': 'error',
    // A blank line after 'use client' and 'use server'.
    'repo/blank-line-after-directive': 'error',
    // Class names are joined with cn(), never with a template string or +.
    'repo/no-class-concatenation': 'error',
    // A Progress or a Meter has a name: a screen reader hears only its value otherwise.
    'repo/gauge-name': 'error',
    // A tooltip trigger that can be disabled stays focusable, or its tooltip never shows.
    'repo/focusable-disabled-trigger': 'error',
    // Card's parts in a Card, Empty's in an Empty, and no Card only to frame an Empty.
    'repo/no-mixed-parts': 'error',
    // An icon takes no size-3, size-3.5 or size-4: its part sizes it, or a size-icon-* token.
    'repo/icon-size-token': 'error',
    // A Card's padding and gap come from its `size`, never from p-* or gap-* by hand.
    'repo/card-size': 'error',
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
