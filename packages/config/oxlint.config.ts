import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  env: { ...base.env, node: true },
});
