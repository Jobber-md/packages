import { defineConfig } from 'oxlint';

import { kitBase as base, devAgentImportPatterns } from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  plugins: [...(base.plugins ?? []), 'react', 'jsx-a11y', 'nextjs'],
  env: { ...base.env, browser: true, node: true },
  rules: {
    ...base.rules,
    'react/react-in-jsx-scope': 'off',
    // A link in `render` (`<Card render={<a href="…" />}>`) gets its text from the part, which the
    // rule can't see. A link left empty on its own is still caught, by `anchor-has-content`.
    // The other elements are the rule's own list, which an option replaces.
    'jsx-a11y/control-has-associated-label': [
      'error',
      {
        ignoreElements: ['a', 'audio', 'canvas', 'embed', 'input', 'textarea', 'tr', 'video'],
      },
    ],
    'import/no-unassigned-import': ['warn', { allow: ['**/*.css'] }],
    // The playground alone reads the recipes, for its controls; nothing here takes ui-sdk's agent bridge.
    'no-restricted-imports': ['error', { patterns: devAgentImportPatterns }],
  },
});
