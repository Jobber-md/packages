import { defineConfig } from 'oxfmt';

import base from '../../oxfmt.config.ts';

export default defineConfig({
  ...base,
  // Class strings in tv() and cn() too, sorted against the token theme.
  sortTailwindcss: { stylesheet: './src/styles/format.css', functions: ['cn', 'tv'] },
});
