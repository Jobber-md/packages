import { defineConfig } from 'oxlint';

import base from '../../oxlint.config.ts';

export default defineConfig({
  ...base,
  plugins: [...(base.plugins ?? []), 'react', 'jsx-a11y'],
  env: { ...base.env, node: true },
  rules: {
    ...base.rules,
    'react/react-in-jsx-scope': 'off',
    // A letter has no stylesheet, no script and no Tailwind: nothing of the page's kit works in it.
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['@jobber-space/*', 'next', 'next/*', 'node:*'],
            message: 'A letter’s parts are React alone: nothing of the kit, of Next or of Node.',
          },
        ],
      },
    ],
  },
});
