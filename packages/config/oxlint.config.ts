import { defineConfig } from 'oxlint';

import base from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  env: { ...base.env, node: true },
});
