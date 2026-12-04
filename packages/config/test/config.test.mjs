import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { formatConfig } from '../dist/oxfmt.js';
import oxlint, { lintBase } from '../dist/oxlint.js';

test('formatConfig: the groups and the patterns a project gives', () => {
  const config = formatConfig({
    first: ['server-only'],
    workspace: ['@acme/**'],
    ignorePatterns: ['**/generated/**'],
  });

  assert.deepEqual(config.sortImports.groups.slice(0, 5), [
    'first',
    'side_effect',
    'builtin',
    'external',
    'workspace',
  ]);
  assert.deepEqual(config.sortImports.customGroups, [
    { groupName: 'first', elementNamePattern: ['server-only'] },
    { groupName: 'workspace', elementNamePattern: ['@acme/**'] },
  ]);
  assert.ok(config.ignorePatterns.includes('pnpm-lock.yaml'));
  assert.ok(config.ignorePatterns.includes('**/generated/**'));
});

test('formatConfig without options: no empty groups', () => {
  const { sortImports } = formatConfig();

  assert.deepEqual(sortImports.customGroups, []);
  assert.ok(!sortImports.groups.includes('first'));
  assert.ok(!sortImports.groups.includes('workspace'));
});

test('oxlint: the base, the plugin resolved, its recommended rules on', () => {
  assert.equal(oxlint.jsPlugins.length, 1);
  assert.ok(oxlint.jsPlugins[0].includes('oxlint-plugin'));
  assert.equal(oxlint.rules.curly[0], 'error');
  // Types are imported apart from values, in every project.
  assert.deepEqual(oxlint.rules['import/consistent-type-specifier-style'], [
    'error',
    'prefer-top-level',
  ]);
  assert.equal(
    oxlint.rules['typescript/consistent-type-imports'][1].fixStyle,
    'separate-type-imports',
  );
  assert.equal(oxlint.rules['jobber-space/separate-type-exports'], 'error');
  assert.ok(Object.keys(oxlint.rules).some((rule) => rule.startsWith('jobber-space/')));
  assert.ok(!Object.keys(lintBase.rules).some((rule) => rule.startsWith('jobber-space/')));
});

test('the tsconfig base is plain JSON with comments, strict', () => {
  const text = readFileSync(new URL('../tsconfig.base.json', import.meta.url), 'utf8');

  assert.match(text, /"strict": true/);
  assert.match(text, /"module": "nodenext"/);
});
