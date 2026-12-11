import assert from 'node:assert/strict';
import { test } from 'node:test';

import { transformScript, transformStyles } from '../codemod/icon-button.mjs';

test('an icon button becomes a ghost, neutral Button, its import the button entry', () => {
  const { text, notes } = transformScript(
    `import { IconButton } from '@jobber-space/components/icon-button';\n\nconst a = (\n  <IconButton aria-label="Close" rounded="full">\n    <XIcon />\n  </IconButton>\n);\n`,
  );

  assert.equal(
    text,
    `import { Button } from '@jobber-space/components/button';\n\nconst a = (\n  <Button variant="ghost" tone="neutral" aria-label="Close" rounded="full">\n    <XIcon />\n  </Button>\n);\n`,
  );
  assert.deepEqual(notes, []);
});

test('a variant or a tone given stays, and the defaults go before a spread', () => {
  const { text } = transformScript(
    `import { IconButton } from '@jobber-space/components/icon-button';\n` +
      `const a = <IconButton variant="outline" aria-label="A" />;\n` +
      `const b = <IconButton\n  onClick={() => { go(); }}\n  tone="danger"\n  aria-label="B"\n/>;\n` +
      `const c = <IconButton {...props} />;\n`,
  );

  assert.match(text, /<Button tone="neutral" variant="outline" aria-label="A" \/>/);
  assert.match(
    text,
    /<Button variant="ghost"\n {2}onClick=\{\(\) => \{ go\(\); \}\}\n {2}tone="danger"/,
  );
  assert.match(text, /<Button variant="ghost" tone="neutral" \{\.\.\.props\} \/>/);
});

test('inside a render prop, the skeleton square, and the types renamed', () => {
  const { text } = transformScript(
    `import { IconButton, IconButtonSkeleton, type IconButtonProps } from '@jobber-space/components/icon-button';\n` +
      `type P = Omit<IconButtonProps, 'children'>;\n` +
      `const t = <TooltipTrigger render={<IconButton size="sm" aria-label="Undo" />} />;\n` +
      `const s = <IconButtonSkeleton size="lg" rounded="full" />;\n`,
  );

  assert.equal(
    text,
    `import { Button, ButtonSkeleton } from '@jobber-space/components/button';\n` +
      `import type { ButtonProps } from '@jobber-space/components/button';\n` +
      `type P = Omit<ButtonProps, 'children'>;\n` +
      `const t = <TooltipTrigger render={<Button variant="ghost" tone="neutral" size="sm" aria-label="Undo" />} />;\n` +
      `const s = <ButtonSkeleton square size="lg" rounded="full" />;\n`,
  );
});

test("the names join the file's own import of the button entry", () => {
  const { text } = transformScript(
    `import { Button } from '@jobber-space/components/button';\n` +
      `import { IconButton, iconButtonVariants } from '@jobber-space/components/icon-button';\n` +
      `const v = iconButtonVariants.size;\n` +
      `const a = <><Button>Save</Button><IconButton aria-label="More" /></>;\n`,
  );

  assert.equal(
    text,
    `import { Button, buttonVariants } from '@jobber-space/components/button';\n` +
      `const v = buttonVariants.size;\n` +
      `const a = <><Button>Save</Button><Button variant="ghost" tone="neutral" aria-label="More" /></>;\n`,
  );
});

test("an alias keeps its name, and so does IconButton beside a Button of the file's own", () => {
  assert.equal(
    transformScript(
      `import { IconButton as Icon } from '@jobber-space/components/icon-button';\nconst a = <Icon aria-label="A" />;\n`,
    ).text,
    `import { Button as Icon } from '@jobber-space/components/button';\nconst a = <Icon variant="ghost" tone="neutral" aria-label="A" />;\n`,
  );

  assert.equal(
    transformScript(
      `import { Button } from 'another-kit';\nimport { IconButton } from '@jobber-space/components/icon-button';\nconst a = <IconButton aria-label="A"><XIcon /></IconButton>;\n`,
    ).text,
    `import { Button } from 'another-kit';\nimport { Button as IconButton } from '@jobber-space/components/button';\nconst a = <IconButton variant="ghost" tone="neutral" aria-label="A"><XIcon /></IconButton>;\n`,
  );
});

test('what it leaves to a person: a value, a re-export, the slot in a selector', () => {
  const { text, notes } = transformScript(
    `import { IconButton } from '@jobber-space/components/icon-button';\n` +
      `export { IconButtonSkeleton } from '@jobber-space/components/icon-button';\n` +
      `const parts = { button: IconButton };\n` +
      `const css = '[&_[data-slot=icon-button]]:hidden';\n`,
  );

  assert.match(text, /\{ button: Button \}/);
  assert.equal(notes.length, 3);
  assert.equal(transformStyles("[data-slot='icon-button'] {}\n").notes.length, 1);
});

test('a file without IconButton is left as it is', () => {
  const plain = `import { Button } from '@jobber-space/components/button';\nconst a = <Button>Save</Button>;\n`;

  assert.deepEqual(transformScript(plain), { text: plain, notes: [] });
});
