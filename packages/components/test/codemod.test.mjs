import assert from 'node:assert/strict';
import { test } from 'node:test';

import { recipeUtilities, transformScript, transformStyles } from '../codemod/css.mjs';

test('cn and tv leave the kit for the app and tailwind-variants', () => {
  const { text } = transformScript(
    "import { cn, tv } from '@jobber-space/components/utils';\nimport type { VariantProps } from '@jobber-space/components/utils';\n",
  );

  assert.equal(
    text,
    "import { cn } from '#/lib/cn';\nimport { tv } from 'tailwind-variants';\nimport type { VariantProps } from 'tailwind-variants';\n",
  );
});

test('the module for cn is the one given', () => {
  const { text } = transformScript("import { cn } from '@jobber-space/components/utils';\n", {
    cn: '@/lib/utils',
  });

  assert.equal(text, "import { cn } from '@/lib/utils';\n");
});

test("a recipe becomes its utility's class, a property of the same name stays", () => {
  const { text, notes } = transformScript(
    "import { popupSurface, listItem as row } from '@jobber-space/components/recipes';\nconst a = cn(popupSurface, 'p-1');\nconst b = <div className={row} />;\nconst c = { popupSurface: 1, x: theme.popupSurface };\n",
  );

  assert.equal(
    text,
    "const a = cn('popup-surface', 'p-1');\nconst b = <div className={'list-row'} />;\nconst c = { popupSurface: 1, x: theme.popupSurface };\n",
  );
  assert.equal(notes.length, 1);
});

test('every recipe of the old entry has a utility', () => {
  assert.equal(Object.keys(recipeUtilities).length, 13);
});

test("appearance is variant on the kit's components only", () => {
  const { text } = transformScript(
    'import { Card } from \'@jobber-space/components/card\';\nimport type { CardAppearance } from \'@jobber-space/components/card\';\n<Card\n  onClick={() => go()}\n  appearance="plain"\n/>;\n<Other appearance="x" />;\nlet a: CardAppearance;\n<div className="data-[appearance=plain]:p-0" />;\n',
  );

  assert.match(text, /<Card\n {2}onClick=\{\(\) => go\(\)\}\n {2}variant="plain"/);
  assert.match(text, /<Other appearance="x" \/>/);
  assert.match(text, /let a: CardVariant;/);
  assert.match(text, /data-\[variant=plain\]/);
});

test('a stylesheet imports tailwind.css and no longer scans the kit', () => {
  const { text } = transformStyles(
    "@import 'tailwindcss';\n@import '@jobber-space/components/theme.css';\n@source '../node_modules/@jobber-space/components';\n[data-slot='card'][data-appearance='plain'] {}\n",
  );

  assert.equal(
    text,
    "@import 'tailwindcss';\n@import '@jobber-space/components/tailwind.css';\n[data-slot='card'][data-variant='plain'] {}\n",
  );
});
