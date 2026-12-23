import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  overrides: [
    {
      files: ['src/**'],
      rules: {
        // The app gives the way to its database: no driver here, and nothing of the kit.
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
                  'pg',
                  'pg/*',
                ],
                message: 'Node alone: no driver, no React, nothing of the kit.',
              },
            ],
          },
        ],
      },
    },
  ],
});
