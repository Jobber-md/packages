import { defineConfig } from 'oxlint';

import base from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  plugins: [...(base.plugins ?? []), 'react', 'jsx-a11y'],
  env: { ...base.env, browser: true },
  rules: {
    ...base.rules,
    'react/react-in-jsx-scope': 'off',
  },
});
