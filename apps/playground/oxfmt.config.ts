import { defineConfig } from 'oxfmt';

import base from '../../oxfmt.config.ts';

export default defineConfig({
  ...base,
  // Sorted against the app's stylesheet, so the @jobber-space/components tokens sort as Tailwind classes.
  sortTailwindcss: { stylesheet: './src/app/globals.css', functions: ['cn'] },
});
