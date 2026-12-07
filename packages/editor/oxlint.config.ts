import { defineConfig } from 'oxlint';

import { kitBase as base, recipeImportPatterns } from '../../oxlint.config.ts';

/** What a screen needs: React, the kit's components, Tiptap's React side, icons. */
const screenLibraries = [
  'react',
  'react/*',
  'react-dom',
  'react-dom/*',
  '@jobber-space/components/*',
  '@tiptap/react',
  '@tiptap/react/*',
  '@tiptap/static-renderer',
  '@tiptap/static-renderer/*',
  'lucide-react',
];

/**
 * The browser's globals. `/schema` and `/document` run in Node too: a value read from
 * one of these there throws. A Tiptap `parseHTML` takes an element it is given, which
 * runs only where there is a DOM.
 */
const browserGlobals = ['window', 'document', 'navigator', 'location', 'localStorage', 'DOMParser'];

export default defineConfig({
  ...base,
  plugins: [...(base.plugins ?? []), 'react', 'jsx-a11y'],
  env: { ...base.env, browser: true },
  rules: {
    ...base.rules,
    'react/react-in-jsx-scope': 'off',
  },
  overrides: [
    {
      // The schema runs on a server that checks stored texts, without React or a DOM.
      files: ['src/schema/**'],
      env: { browser: false },
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              ...recipeImportPatterns,
              {
                group: screenLibraries,
                message: '`/schema` runs in Node, without React and the components.',
              },
            ],
          },
        ],
        'no-restricted-globals': ['error', ...browserGlobals],
      },
    },
    {
      // The document's names and helpers: for a zod schema in an API, which loads no Tiptap.
      files: ['src/document/**'],
      env: { browser: false },
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              ...recipeImportPatterns,
              {
                group: [...screenLibraries, '@tiptap/*'],
                message: '`/document` is plain TypeScript: no Tiptap, no React, no components.',
              },
            ],
          },
        ],
        'no-restricted-globals': ['error', ...browserGlobals],
      },
    },
  ],
});
