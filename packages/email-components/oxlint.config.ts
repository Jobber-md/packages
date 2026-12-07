import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  env: { ...base.env, node: true },
  rules: {
    ...base.rules,
  },
  overrides: [
    {
      files: ['src/**'],
      rules: {
        // A letter has no stylesheet, no script and no Tailwind, and its parts run on any server.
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
                message:
                  'A letter’s parts are plain functions: no React, no Node, nothing of the kit.',
              },
            ],
          },
        ],
      },
    },
  ],
});
