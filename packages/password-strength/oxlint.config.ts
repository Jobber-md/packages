import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  overrides: [
    {
      files: ['src/**'],
      rules: {
        // A password is measured in code points, `[...password]`, as the tables it is checked
        // against are: an emoji of several code points counts as several characters on purpose.
        'typescript/no-misused-spread': 'off',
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
