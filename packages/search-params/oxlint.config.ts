import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  rules: {
    ...base.rules,
    // zod's own names: a schema's inside, for a library that reads it, and zod/mini's default.
    'no-underscore-dangle': ['warn', { allow: ['_zod', '_default'] }],
  },
  overrides: [
    {
      files: ['src/**'],
      rules: {
        // A server, a link and a browser use these alike, and a schema may be zod's or zod/mini's.
        'no-restricted-imports': [
          'error',
          {
            paths: ['zod', 'zod/mini'].map((name) => ({
              name,
              message: 'Import from zod/v4/core, which both zod and zod/mini are built on.',
            })),
            patterns: [
              {
                group: [
                  '@jobber-space/*',
                  'react',
                  'react/*',
                  'react-dom',
                  'react-dom/*',
                  'next',
                  'next/*',
                  'node:*',
                ],
                message: 'Plain functions: no React, no Next.js, no Node, nothing of the kit.',
              },
            ],
          },
        ],
      },
    },
  ],
});
