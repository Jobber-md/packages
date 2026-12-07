import { defineConfig } from 'oxlint';

import { kitBase as base, publicTextRule } from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  plugins: [...(base.plugins ?? []), 'react', 'jsx-a11y'],
  env: { ...base.env, browser: true },
  rules: {
    ...base.rules,
    'react/react-in-jsx-scope': 'off',
    // A public package: no app's words in it (the root config's publicTextRule).
    'jobber-space/no-restricted-text': publicTextRule,
  },
});
