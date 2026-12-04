import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// oxlint over small files with the plugin from source and `separate-type-exports` on.
const plugin = fileURLToPath(new URL('../src/index.ts', import.meta.url));
const oxlint = fileURLToPath(new URL('../node_modules/.bin/oxlint', import.meta.url));

function lint(files, fix = false) {
  const dir = mkdtempSync(join(tmpdir(), 'jobber-space-type-exports-'));

  writeFileSync(
    join(dir, '.oxlintrc.json'),
    JSON.stringify({
      jsPlugins: [plugin],
      rules: { 'jobber-space/separate-type-exports': 'error' },
    }),
  );

  for (const [name, text] of Object.entries(files)) {
    writeFileSync(join(dir, name), text);
  }

  let output;
  const args = [
    '--format',
    'json',
    '-c',
    join(dir, '.oxlintrc.json'),
    ...(fix ? ['--fix'] : []),
    dir,
  ];

  try {
    output = execFileSync(oxlint, args, { encoding: 'utf8' });
  } catch (error) {
    output = error.stdout;
  }

  return {
    found: JSON.parse(output).diagnostics.map(
      (d) => `${d.filename.split('/').at(-1)}:${d.labels[0]?.span.line ?? ''}`,
    ),
    read: (name) => readFileSync(join(dir, name), 'utf8'),
  };
}

const values =
  'export interface Props { a: number }\nexport function make(): Props { return { a: 1 }; }\n';

test('an inline `type` among the exported names is reported; `export type { … }` is not', () => {
  const { found } = lint({
    'a.ts': values,
    'mixed.ts': "export { make, type Props } from './a';\n",
    'only-type.ts': "export { type Props } from './a';\n",
    'apart.ts': "export { make } from './a';\nexport type { Props } from './a';\n",
    'local.ts': 'const y = 1;\ntype Z = number;\nexport { y, type Z };\n',
  });

  assert.deepEqual(found.toSorted(), ['local.ts:3', 'mixed.ts:1', 'only-type.ts:1']);
});

test('--fix splits the statement in two, and leaves one with a comment inside to the hand', () => {
  const { read } = lint(
    {
      'a.ts': values,
      'mixed.ts': "export { make, type Props as P } from './a';\n",
      'commented.ts': "export {\n  make, // the factory\n  type Props,\n} from './a';\n",
    },
    true,
  );

  assert.equal(
    read('mixed.ts'),
    "export { make } from './a';\nexport type { Props as P } from './a';\n",
  );
  assert.equal(
    read('commented.ts'),
    "export {\n  make, // the factory\n  type Props,\n} from './a';\n",
  );
});
