import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

const engineOnly = {
  group: ['react', 'react/*', 'react-dom', 'react-dom/*', 'next', 'next/*', '@jobber-space/*'],
  message: 'The i18n engine has no React, no Next and nothing of the kit.',
};

export default defineConfig({
  ...base,
  env: { ...base.env, node: true },
  rules: {
    ...base.rules,
    // The engine runs in an API, in a script and in any page: what a React app needs is its own.
    'no-restricted-imports': ['error', { patterns: [engineOnly] }],
  },
  overrides: [
    {
      // The engine's modules go into pages too: Node's own modules stay in its `./node` entry.
      files: ['src/**/*.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              engineOnly,
              {
                group: ['node:*'],
                message: "A page pulls every module of the engine: Node's go in src/node.ts.",
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/node.ts'],
      rules: { 'no-restricted-imports': ['error', { patterns: [engineOnly] }] },
    },
  ],
});
