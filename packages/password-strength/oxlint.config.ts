import { defineConfig } from 'oxlint';

import base from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  overrides: [
    {
      files: ['src/**'],
      rules: {
        // The same check runs in a form and on the server that decides.
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '@jobber-space/*',
                  'react',
                  'react/*',
                  'react-dom',
                  'react-dom/*',
                  'node:*',
                ],
                message: 'Plain functions: no React, no Node, nothing of the kit.',
              },
            ],
          },
        ],
      },
    },
  ],
});
