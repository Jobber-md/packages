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
    // The playground alone reads the recipes, for its controls; the agent bridge only in dev.
    'no-restricted-imports': ['error', { patterns: devAgentImportPatterns }],
  },
  overrides: [
    {
      // The one importer of the dev-only agent bridge.
      files: ['src/lib/dev-agent.ts'],
      rules: { 'no-restricted-imports': 'off' },
    },
  ],
});
