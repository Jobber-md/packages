import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

// React through createElement, no JSX: the package builds with tsc alone.
export default defineConfig({
  ...base,
  env: { ...base.env, browser: true, node: true },
  rules: {
    ...base.rules,
    // The server-only marker of server.ts.
    'import/no-unassigned-import': ['warn', { allow: ['server-only'] }],
  },
});
