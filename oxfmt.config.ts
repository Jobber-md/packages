import { defineConfig } from 'oxfmt';

/*
 * Shared formatting. Every package and the playground have their own oxfmt.config.ts that
 * spreads this one (oxfmt has no `extends`) and adds its own options, e.g. Tailwind class
 * sorting against its stylesheet.
 */
export default defineConfig({
  printWidth: 100,
  singleQuote: true,
  trailingComma: 'all',
  sortImports: {
    // Side-effect imports join the sort so that a stylesheet has a fixed place: last.
    sortSideEffects: true,
    customGroups: [
      // The kit's own packages: a group of their own, between npm's and the file's own.
      { groupName: 'workspace', elementNamePattern: ['@jobber-space/**'] },
    ],
    groups: [
      'side_effect',
      'builtin',
      'external',
      'workspace',
      ['internal', 'subpath'],
      ['parent', 'sibling', 'index'],
      'unknown',
      'side_effect_style',
    ],
  },
  sortPackageJson: true,
  ignorePatterns: [
    'pnpm-lock.yaml',
    '**/cn-tables.ts',
    '**/next-env.d.ts',
    '.agents/**',
    // Written by changesets.
    '**/CHANGELOG.md',
  ],
});
