import { defineConfig } from 'oxlint';

import { kitBase as base } from '../../oxlint.config.ts';

// The contract and the client run in a browser and on Node: the web's fetch alone.
const web = {
  group: ['@jobber-space/*', 'react', 'react/*', 'react-dom', 'react-dom/*', 'node:*'],
  message: 'The web platform only: no React, no Node, nothing of the kit.',
};

// The server's side (`/server`, `/app`, `/node`) runs on Node alone, and takes its modules.
const node = {
  group: ['@jobber-space/*', 'react', 'react/*', 'react-dom', 'react-dom/*'],
  message: 'Node and the web platform only: nothing of React or the kit.',
};

/*
 * The parts by folder: the contract and the format of server-sent events (`sse.ts`) know no
 * side, and the server and the client don't know each other, so a page carries no server and a
 * server no client. An override replaces the rule, so each one repeats its platform's patterns.
 */
const apart = (platform: typeof web, message: string, group: string[]) => [
  'error',
  { patterns: [platform, { group, message }] },
];

export default defineConfig({
  ...base,
  overrides: [
    {
      files: ['src/**'],
      rules: { 'no-restricted-imports': ['error', { patterns: [web] }] },
    },
    {
      files: ['src/contract/**'],
      rules: {
        'no-restricted-imports': apart(web, 'The contract knows no side: both build on it.', [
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
        'no-restricted-imports': apart(
          web,
          'The sse format alone: no contract, no schema, no side.',
          ['./app/*', './contract/*', './client/*', './node/*', './server/*'],
        ),
      },
    },
    {
      files: ['src/server/**'],
      rules: {
        'no-restricted-imports': apart(
          node,
          'The server takes nothing of the client or the app: an app is built on it.',
          ['../app/*', '../client/*', '../node/*'],
        ),
      },
    },
    {
      files: ['src/client/**'],
      rules: {
        'no-restricted-imports': apart(web, 'The client takes nothing of the server or the app.', [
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
          node,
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
      files: ['src/node/**'],
      rules: {
        // As the app: the server's internals through one file, so what it builds on is listed there.
        'no-restricted-imports': apart(
          node,
          '/node adapts anything that answers a `Request`: of the rest, `server/internal.ts` alone.',
          [
            '../app/*',
            '../client/*',
            '../contract/*',
            '../sse.js',
            '../server/*',
            '!../server/internal.js',
          ],
        ),
      },
    },
  ],
});
