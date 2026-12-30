import { defineConfig } from 'oxfmt';

import { formatConfig } from './packages/config/src/oxfmt.ts';

/*
 * Shared formatting, @jobber-space/config's from its source. What needs options of its own has
 * an oxfmt.config.ts that spreads this one (oxfmt has no `extends`): the playground, for Tailwind
 * class sorting against its stylesheet.
 */
export default defineConfig(
  formatConfig({
    // The kit's own packages: a group of their own, between npm's and the file's own.
    workspace: ['@jobber-space/**'],
    ignorePatterns: [
      '**/cn-tables.ts',
      // Written by the prisma CLI.
      'packages/jobs/migrations/**',
      'packages/jobs/src/generated/**',
      // Written by changesets.
      '**/CHANGELOG.md',
    ],
  }),
);
