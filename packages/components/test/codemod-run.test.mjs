import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

/*
 * An app runs a codemod by its path in node_modules, where pnpm keeps a link to the package. Run so,
 * each one once did nothing and said nothing.
 */
const codemods = fileURLToPath(new URL('../codemod', import.meta.url));

const cases = [
  [
    'icon-button.mjs',
    'import { IconButton } from \'@jobber-space/components/icon-button\';\n<IconButton aria-label="Add" />;\n',
    /<Button variant="ghost"/,
  ],
  [
    'defaults.mjs',
    "document.querySelector(\"[data-slot='card'][data-size='md']\");\n",
    /:is\(:not\(\[data-size\]\),\[data-size='md'\]\)/,
  ],
  [
    'variants.mjs',
    'import { Card } from \'@jobber-space/components/card\';\n<Card align="center" />;\n',
    /<Card layout="centered" \/>/,
  ],
  [
    'native-checks.mjs',
    "import { Switch, SwitchThumb } from '@jobber-space/components/switch';\n<Switch>\n  <SwitchThumb />\n</Switch>;\n",
    /<Switch \/>/,
  ],
];

for (const [name, source, moved] of cases) {
  test(`${name} runs through a link to the package`, () => {
    const app = mkdtempSync(join(tmpdir(), 'codemod-'));

    try {
      // Apart from the sources: the codemod follows links, and would rewrite itself.
      const src = join(app, 'src');

      mkdirSync(src);
      symlinkSync(codemods, join(app, 'linked'), 'dir');
      writeFileSync(join(src, 'page.tsx'), source);

      const said = execFileSync('node', [join(app, 'linked', name), src], { encoding: 'utf8' });

      assert.match(said, /1 files changed/);
      assert.match(readFileSync(join(src, 'page.tsx'), 'utf8'), moved);
    } finally {
      rmSync(app, { recursive: true, force: true });
    }
  });
}
