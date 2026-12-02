import { defineConfig } from 'oxfmt';

import base from '../../oxfmt.config.ts';

export default defineConfig({
  ...base,
  // Sorted against the token theme of @jobber-space/components.
  sortTailwindcss: { stylesheet: '../components/src/styles/format.css', functions: ['cn'] },
});
