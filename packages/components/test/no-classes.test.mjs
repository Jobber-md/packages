import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

/*
 * The kit's looks are CSS by data-slot, and no `@source` points the app's Tailwind at the kit's
 * files: a class written in a component would build no CSS, and its look would drop without an
 * error. So no part writes one. CollapsibleTrigger's `group` is the one exception: a marker for the
 * app's own `group-data-open:`, not a look.
 */
const src = new URL('../src/', import.meta.url).pathname;

async function sources(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });

  return entries
    .filter(
      (entry) => entry.isFile() && /\.tsx?$/.test(entry.name) && !entry.name.endsWith('.check.ts'),
    )
    .map((entry) => join(entry.parentPath, entry.name));
}

test('no part of the kit writes a class: its looks are CSS', async () => {
  const found = [];

  for (const file of await sources(src)) {
    const lines = (await readFile(file, 'utf8')).split('\n');

    lines.forEach((line, index) => {
      const code = line.trim();

      if (code.startsWith('*') || code.startsWith('//') || code.startsWith('/*')) {
        return;
      }

      if (/className=["'`{]["'`]|className="/.test(code) || /\bclass(Name)?:\s*["'`]/.test(code)) {
        found.push(`${file.slice(src.length)}:${index + 1}: ${code}`);
      }
    });
  }

  assert.deepEqual(found, []);
});
