import { defineConfig } from 'oxfmt';

import { formatConfig } from './packages/config/src/oxfmt.ts';

/*
 * Shared formatting, @jobber-space/config's from its source. Every package and the playground
 * have their own oxfmt.config.ts that spreads this one (oxfmt has no `extends`) and adds its own
 * options, e.g. Tailwind class sorting against its stylesheet.
 */
export default defineConfig(
  formatConfig({
    // The kit's own packages: a group of their own, between npm's and the file's own.
    workspace: ['@jobber-space/**'],
    ignorePatterns: [
      '**/cn-tables.ts',
      // Written by changesets.
      '**/CHANGELOG.md',
      // Written by packages/components/scripts/bridge.mjs from the manifest; a test holds them.
      '**/src/styles/bridge.css',
      '**/codemod/cn.config.mjs',
      '**/theme/component-tokens.ts',
      // Written by packages/components/scripts/looks.mjs from styles/looks/; a test holds them.
      '**/src/components/*/*.look.css',
      '**/src/editor.look.css',
      '**/src/styles/shared/control.css',
      '**/src/styles/shared/focus-ring.css',
      '**/src/styles/shared/list.css',
      '**/src/styles/shared/pending.css',
      '**/src/styles/shared/popup.css',
      '**/src/styles/shared/scroll-fade.css',
      '**/src/styles/shared/scrollbar.css',
      '**/src/styles/shared/sidebar.css',
      '**/src/styles/shared/tap-target.css',
    ],
  }),
);
