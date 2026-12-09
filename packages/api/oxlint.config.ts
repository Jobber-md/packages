import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

// One contract runs in a browser, on a Node server and at the edge: the web's fetch alone.
const platform = {
  group: ['@jobber-space/*', 'react', 'react/*', 'react-dom', 'react-dom/*', 'node:*'],
  message: 'The web platform only: no React, no Node, nothing of the kit.',
};

/*
 * The parts by folder: the contract and the format of server-sent events (`sse.ts`) know no
 * side, and the server and the client don't know each other, so a page carries no server and a
 * server no client. `/node` alone takes Node's modules, and nothing of the rest. An override replaces the rule, so each one repeats the platform's patterns.
 */
const apart = (message: string, group: string[]) => [
  'error',
  { patterns: [platform, { group, message }] },
];

export default defineConfig({
  ...base,
  overrides: [
    {
      files: ['src/**'],
      rules: { 'no-restricted-imports': ['error', { patterns: [platform] }] },
    },
    {
      files: ['src/contract/**'],
      rules: {
        'no-restricted-imports': apart('The contract knows no side: both build on it.', [
          '../app/*',
          '../client/*',
          '../node/*',
          '../server/*',
          '../sse.js',
        ]),
      },
    },
    {
      files: ['src/sse.ts'],
      rules: {
        'no-restricted-imports': apart('The sse format alone: no contract, no schema, no side.', [
          './app/*',
          './contract/*',
          './client/*',
          './node/*',
          './server/*',
        ]),
      },
    },
    {
      files: ['src/server/**'],
      rules: {
        'no-restricted-imports': apart(
          'The server takes nothing of the client or the app: an app is built on it.',
          ['../app/*', '../client/*', '../node/*'],
        ),
      },
    },
    {
      files: ['src/client/**'],
      rules: {
        'no-restricted-imports': apart('The client takes nothing of the server or the app.', [
          '../app/*',
          '../node/*',
          '../server/*',
        ]),
      },
    },
    {
      files: ['src/app/**'],
      rules: {
        // The server's internals reach the app through one file, so what it builds on is listed there.
        'no-restricted-imports': apart(
          'The app is built on the server, by its entry and `server/internal.ts`: it carries no client.',
          [
            '../client/*',
            '../node/*',
            '../server/*',
            '!../server/index.js',
            '!../server/internal.js',
          ],
        ),
      },
    },
    {
      // Node's own modules here alone: an app on Node, adapted to whatever answers a `Request`.
      files: ['src/node/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['@jobber-space/*', 'react', 'react/*', 'react-dom', 'react-dom/*'],
                message: 'Node and the web platform only: nothing of React or the kit.',
              },
              {
                group: ['../*'],
                message:
                  '/node adapts anything that answers a `Request`: nothing of the other folders.',
              },
            ],
          },
        ],
      },
    },
  ],
});
