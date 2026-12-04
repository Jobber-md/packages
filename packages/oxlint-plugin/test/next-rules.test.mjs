import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// oxlint over small files with the plugin from source and the three rules of `./next` on.
const plugin = fileURLToPath(new URL('../src/index.ts', import.meta.url));
const oxlint = fileURLToPath(new URL('../node_modules/.bin/oxlint', import.meta.url));

function lint(files) {
  const dir = mkdtempSync(join(tmpdir(), 'jobber-space-next-rules-'));

  writeFileSync(
    join(dir, '.oxlintrc.json'),
    JSON.stringify({
      jsPlugins: [plugin],
      rules: {
        'jobber-space/one-translator': 'error',
        'jobber-space/metadata-shape': 'error',
        'jobber-space/client-language-name': 'error',
      },
    }),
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

  return JSON.parse(output).diagnostics.map((d) => `${d.filename.split('/').at(-1)} ${d.code}`);
}

test('one-translator: a second translator in one function', () => {
  const found = lint({
    'two.tsx': `export function A() { const t = useTranslations(); const u = useTranslations(); return t('a') + u('b'); }`,
    'one.tsx': `export function B() { const t = useTranslations(); return t('a'); }\nexport async function C() { const t = await getTranslations(); return t('b'); }`,
  });

  assert.deepEqual(found, ['two.tsx jobber-space(one-translator)']);
});

test('metadata-shape: the object on one line, no blank line before the return', () => {
  const found = lint({
    'bad.ts': `export async function generateMetadata() {\n  const t = await getTranslations();\n  return { title: t('a') };\n}\n`,
    'good.ts': `export async function generateMetadata() {\n  const t = await getTranslations();\n\n  return {\n    title: t('a'),\n  };\n}\n`,
  });

  assert.deepEqual(found.toSorted(), [
    'bad.ts jobber-space(metadata-shape)',
    'bad.ts jobber-space(metadata-shape)',
  ]);
});

test('client-language-name: format.displayName of a language in a client file only', () => {
  const found = lint({
    'client.tsx': `'use client';\n\nexport function A({ format }) { return format.displayName('ro', { type: 'language' }); }`,
    'server.tsx': `export function B({ format }) { return format.displayName('ro', { type: 'language' }); }`,
    'region.tsx': `'use client';\n\nexport function C({ format }) { return format.displayName('MD', { type: 'region' }); }`,
  });

  assert.deepEqual(found, ['client.tsx jobber-space(client-language-name)']);
});
