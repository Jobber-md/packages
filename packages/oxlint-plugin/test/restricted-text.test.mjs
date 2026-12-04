import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// oxlint over a small file with the plugin from source and `no-restricted-text` configured.
const plugin = fileURLToPath(new URL('../src/index.ts', import.meta.url));
const oxlint = fileURLToPath(new URL('../node_modules/.bin/oxlint', import.meta.url));

function lint(text, patterns) {
  const dir = mkdtempSync(join(tmpdir(), 'jobber-space-restricted-text-'));

  writeFileSync(
    join(dir, '.oxlintrc.json'),
    JSON.stringify({
      jsPlugins: [plugin],
      rules: { 'jobber-space/no-restricted-text': ['error', { patterns }] },
    }),
  );
  writeFileSync(join(dir, 'a.ts'), text);

  let output;

  try {
    output = execFileSync(oxlint, ['--format', 'json', '-c', join(dir, '.oxlintrc.json'), dir], {
      encoding: 'utf8',
    });
  } catch (error) {
    output = error.stdout;
  }

  return JSON.parse(output)
    .diagnostics.filter((d) => d.code === 'jobber-space(no-restricted-text)')
    .map((d) => `${d.labels[0]?.span.line}: ${d.message}`);
}

test('each match is reported where it is, with the pattern’s message and the text found', () => {
  const found = lint("// A tap within 44px (UX-18).\nexport const label = 'Ответы';\n", [
    { pattern: '[\\u0400-\\u04FF]+', message: 'Another language' },
    { pattern: '\\b[A-Z]{2,}-\\d+\\b', message: 'A ticket id' },
  ]);

  assert.deepEqual(found.toSorted(), [
    '1: A ticket id ("UX-18")',
    '2: Another language ("Ответы")',
  ]);
});

test('nothing is reported without patterns, or when nothing matches', () => {
  assert.deepEqual(lint("export const a = 'UX-18';\n", []), []);
  assert.deepEqual(
    lint("export const a = 'UTF-8';\n", [
      { pattern: '\\b(?!UTF-)[A-Z]{2,}-\\d+\\b', message: 'id' },
    ]),
    [],
  );
});
