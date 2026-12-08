import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// oxlint over small files with the plugin from source and `no-export-all` on.
const plugin = fileURLToPath(new URL('../src/index.ts', import.meta.url));
const oxlint = fileURLToPath(new URL('../node_modules/.bin/oxlint', import.meta.url));

function lint(files) {
  const dir = mkdtempSync(join(tmpdir(), 'jobber-space-export-all-'));

  writeFileSync(
    join(dir, '.oxlintrc.json'),
    JSON.stringify({ jsPlugins: [plugin], rules: { 'jobber-space/no-export-all': 'error' } }),
  );

  for (const [name, text] of Object.entries(files)) {
    writeFileSync(join(dir, name), text);
  }

  let output;

  try {
    output = execFileSync(oxlint, ['--format', 'json', '-c', join(dir, '.oxlintrc.json'), dir], {
      encoding: 'utf8',
    });
  } catch (error) {
    output = error.stdout;
  }

  return JSON.parse(output).diagnostics.map(
    (d) => `${d.filename.split('/').at(-1)}:${d.labels[0]?.span.line ?? ''}`,
  );
}

test('`export * from` is reported; a re-export by name and `export * as ns` are not', () => {
  const found = lint({
    'a.ts': 'export const a = 1;\nexport type B = number;\n',
    'all.ts': "export * from './a';\n",
    'all-types.ts': "export type * from './a';\n",
    'named.ts': "export { a } from './a';\nexport type { B } from './a';\n",
    'namespace.ts': "export * as ns from './a';\n",
  });

  assert.deepEqual(found.toSorted(), ['all-types.ts:1', 'all.ts:1']);
});
