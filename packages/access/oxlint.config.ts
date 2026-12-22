import { defineConfig } from 'oxlint';

import { kitBase as base, publicTextRule } from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  overrides: [
    {
      files: ['src/**'],
      rules: {
        // A public package: no app's words in it.
        'jobber-space/no-restricted-text': publicTextRule,
        // A page asks the same questions the server does.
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
