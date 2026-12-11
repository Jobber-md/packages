import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// oxlint over small files with the plugin from source and `button-name` on.
const plugin = fileURLToPath(new URL('../src/index.ts', import.meta.url));
const oxlint = fileURLToPath(new URL('../node_modules/.bin/oxlint', import.meta.url));

function lint(files) {
  const dir = mkdtempSync(join(tmpdir(), 'jobber-space-button-name-'));
  const config = join(dir, '.oxlintrc.json');

  writeFileSync(
    config,
    JSON.stringify({ jsPlugins: [plugin], rules: { 'jobber-space/button-name': 'error' } }),
  );

  for (const [name, text] of Object.entries(files)) {
    writeFileSync(join(dir, name), text);
  }

  let output;

  try {
    output = execFileSync(oxlint, ['--format', 'json', '-c', config, dir], { encoding: 'utf8' });
  } catch (error) {
    output = error.stdout;
  }

  return JSON.parse(output)
    .diagnostics.filter((d) => d.code === 'jobber-space(button-name)')
    .map((d) => d.filename.split('/').at(-1))
    .toSorted();
}

test('an icon alone needs an aria-label; a spread may carry it', () => {
  const found = lint({
    'bare.tsx': `const a = <Button variant="ghost"><XIcon aria-hidden /></Button>;`,
    'corner.tsx': `const a = <Button><BellIcon /><StatusIndicator placement="corner" /></Button>;`,
    'labelledby.tsx': `const a = <Button aria-labelledby="title"><XIcon /></Button>;`,
    'named.tsx': `const a = <Button aria-label="Close"><XIcon aria-hidden /></Button>;`,
    'spread.tsx': `const a = <Button {...props}><XIcon /></Button>;`,
  });

  // `aria-labelledby` alone names it, but the square reads `aria-label`.
  assert.deepEqual(found, ['bare.tsx', 'corner.tsx', 'labelledby.tsx']);
});

test('text takes no aria-label, at any depth and beside an icon', () => {
  const found = lint({
    'beside.tsx': `const a = <Button aria-label="Save the draft"><SaveIcon /> Save</Button>;`,
    'deep.tsx': `const a = <Button aria-label="Save"><span>Save</span></Button>;`,
    'string.tsx': `const a = <Button aria-label="Save">{'Save'}</Button>;`,
    'plain.tsx': `const a = <Button><SaveIcon /> Save</Button>;`,
  });

  assert.deepEqual(found, ['beside.tsx', 'deep.tsx', 'string.tsx']);
});

test("a trigger drawn as a Button lends it its children; what can't be told is left alone", () => {
  const found = lint({
    'trigger.tsx': `const a = <TooltipTrigger render={<Button variant="ghost" />}><TrashIcon /></TooltipTrigger>;`,
    'trigger-named.tsx': `const a = <MenuTrigger render={<Button aria-label="More" />}><EllipsisIcon /></MenuTrigger>;`,
    'trigger-text.tsx': `const a = <MenuTrigger render={<Button aria-label="Actions" />}>Actions</MenuTrigger>;`,
    'expression.tsx': `const a = <Button aria-label="Copy">{icon}</Button>;`,
    'empty.tsx': `const a = <Button aria-label="Close" />;`,
  });

  assert.deepEqual(found, ['trigger-text.tsx', 'trigger.tsx']);
});
