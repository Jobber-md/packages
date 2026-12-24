import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

const OUTSIDE = ['@jobber-space/*', 'react', 'react/*', 'react-dom', 'react-dom/*', 'pg', 'pg/*'];

export default defineConfig({
  ...base,
  // Written by the prisma CLI, all but the functions' SQL.
  ignorePatterns: [...(base.ignorePatterns ?? []), 'migrations/**', 'src/generated/**'],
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
                group: [...OUTSIDE, 'prisma', 'prisma/*', '@prisma/*'],
                message:
                  'Node alone: no driver, no React, nothing of the kit; Prisma in control.ts and runtime.ts.',
              },
            ],
          },
        ],
      },
    },
    {
      // The extension, for an app's prisma.config.ts and for its client.
      files: ['src/control.ts', 'src/runtime.ts'],
      rules: {
        'no-restricted-imports': ['error', { patterns: [{ group: OUTSIDE }] }],
      },
    },
  ],
});
