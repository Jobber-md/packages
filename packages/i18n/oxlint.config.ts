import { defineConfig } from 'oxlint';

import base from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  env: { ...base.env, node: true },
  rules: {
    ...base.rules,
    // The engine runs in an API, in a script and in any page: what a React app needs is its own.
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: [
              'react',
              'react/*',
              'react-dom',
              'react-dom/*',
              'next',
              'next/*',
              '@jobber-space/*',
            ],
            message: 'The i18n engine has no React, no Next and nothing of the kit.',
          },
        ],
      },
    ],
  },
});
