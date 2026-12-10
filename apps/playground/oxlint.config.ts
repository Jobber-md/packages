import { defineConfig } from 'oxlint';

import { kitBase as base, devAgentImportPatterns } from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  plugins: [...(base.plugins ?? []), 'react', 'jsx-a11y', 'nextjs'],
  env: { ...base.env, browser: true, node: true },
  rules: {
    ...base.rules,
    'react/react-in-jsx-scope': 'off',
    'import/no-unassigned-import': ['warn', { allow: ['**/*.css'] }],
    // The playground alone reads the recipes, for its controls; nothing here takes ui-sdk's agent bridge.
    'no-restricted-imports': ['error', { patterns: devAgentImportPatterns }],
  },
});
