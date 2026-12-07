import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  overrides: [
    {
      files: ['src/**'],
      rules: {
        // One contract runs in a browser, on a Node server and at the edge: the web's fetch alone.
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
                message: 'The web platform only: no React, no Node, nothing of the kit.',
              },
            ],
          },
        ],
      },
    },
  ],
});
