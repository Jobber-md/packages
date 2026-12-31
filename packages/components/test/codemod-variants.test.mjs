import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { movedAxes, transformScript, transformStyles, unnamedLooks } from '../codemod/variants.mjs';

const theme = { theme: true };

/** A file with one import of the kit's, moved; its text without the import. */
function moved(imports, code, options) {
  const line = `import { ${imports} } from '@jobber-space/components/x';\n`;
  const { text, notes } = transformScript(line + code, options);

  return { text: text.slice(text.indexOf('\n') + 1), notes };
}

test('an axis has its new name, and the value that has another too', () => {
  const cases = [
    ['Card', '<Card align="center" />', '<Card layout="centered" />'],
    [
      'TableCell',
      "<TableCell kind={'meta'}>1</TableCell>",
      "<TableCell variant={'meta'}>1</TableCell>",
    ],
    [
      'Field',
      '<Field\n  orientation="responsive"\n  invalid\n>',
      '<Field\n  layout="responsive"\n  invalid\n>',
    ],
    ['Message', "<Message align={mine ? 'end' : side}>", "<Message layout={mine ? 'end' : side}>"],
    [
      'Card',
      "<Card align={tall ? 'center' : undefined} />",
      "<Card layout={tall ? 'centered' : undefined} />",
    ],
    ['Field as KitField', '<KitField orientation={at} />', '<KitField layout={at} />'],
    [
      'Card',
      '<Card className="data-[align=center]:p-2" />',
      '<Card className="data-[layout=centered]:p-2" />',
    ],
  ];

  for (const [imports, code, expected] of cases) {
    assert.equal(moved(imports, code).text, expected);
  }
});

test("a part of the app's own under the same name, and another's prop, stay", () => {
  const code =
    'import { Card } from \'#/card\';\n<Card align="center"><Popup align="center" /></Card>;\n';

  assert.equal(transformScript(code).text, code);
});

test('a spread or a comment after an attribute stays as it is', () => {
  const cases = [
    ['Button', '<Button size="md" {...props} />', '<Button {...props} />'],
    ['Card', '<Card align="center" {...props}>', '<Card layout="centered" {...props}>'],
    [
      'IconTile',
      '<IconTile radius="md" {...(a ? { size: 1 } : {})} />',
      '<IconTile {...(a ? { size: 1 } : {})} />',
    ],
    [
      'AudioPlayer',
      '<AudioPlayer size={size} {...props} />',
      "<AudioPlayer compact={(size) === 'compact'} {...props} />",
    ],
    [
      'Card',
      '<Card\n  size="md"\n  // Why.\n  align="center"\n/>',
      '<Card\n  // Why.\n  layout="centered"\n/>',
    ],
  ];

  for (const [imports, code, expected] of cases) {
    assert.equal(moved(imports, code, theme).text, expected);
  }
});

test('a tag inside an attribute of another moves with it', () => {
  assert.equal(
    moved('Card, Field', '<Field orientation="horizontal" render={<Card align="center" />} />')
      .text,
    '<Field layout="horizontal" render={<Card layout="centered" />} />',
  );
});

test('what is no look any more: compact, a height, the corners', () => {
  const cases = [
    [
      'AudioPlayer',
      '<AudioPlayer size="compact" src={src} />',
      '<AudioPlayer compact src={src} />',
    ],
    ['AudioPlayer', '<AudioPlayer size="full" src={src} />', '<AudioPlayer src={src} />'],
    [
      'AudioPlayer',
      '<AudioPlayer size={size} />',
      "<AudioPlayer compact={(size) === 'compact'} />",
    ],
    [
      'CodeBlockContent',
      '<CodeBlockContent maxHeight="md" wrap>',
      '<CodeBlockContent maxHeight="16rem" wrap>',
    ],
    [
      'Button',
      '<Button rounded="full" size="sm" />',
      '<Button className="rounded-full" size="sm" />',
    ],
    [
      'IconTile',
      '<IconTile radius="full" className="p-2" />',
      '<IconTile className="rounded-full p-2" />',
    ],
  ];

  for (const [imports, code, expected] of cases) {
    assert.equal(moved(imports, code).text, expected);
  }

  assert.match(
    moved('Button', '<Button rounded="full" className={cn(a)} />').notes.join('\n'),
    /rounded on Button/,
  );
});

test('the name of the look without a value goes with --theme alone', () => {
  const code = '<Button size="md" variant="soft" />';

  assert.equal(moved('Button', code).text, code);
  assert.equal(moved('Button', code, theme).text, '<Button variant="soft" />');
  assert.equal(
    moved('Badge', "<Badge size={big ? 'md' : 'sm'} variant=\"subtle\" />", theme).text,
    "<Badge size={big ? 'md' : undefined} />",
  );
  assert.equal(moved('Field', '<Field orientation="vertical" />', theme).text, '<Field />');
});

test("a selector on the part's slot, nested too", () => {
  assert.equal(
    transformStyles(
      "[data-slot='card'][data-align='center'] { a: b; }\n[data-slot='table-cell'] {\n  &[data-kind='meta'] { a: b; }\n  td[data-kind='meta'] { a: b; }\n}\n",
    ).text,
    "[data-slot='card'][data-layout='centered'] { a: b; }\n[data-slot='table-cell'] {\n  &[data-variant='meta'] { a: b; }\n  td[data-variant='meta'] { a: b; }\n}\n",
  );
  assert.equal(
    transformStyles("[data-slot='audio-player'][data-size='compact'] {}").text,
    "[data-slot='audio-player'][data-compact] {}",
  );
});

test("ui-sdk's own attributes under the same names stay", () => {
  const css =
    "[data-slot='menu-content'][data-align='center'] {}\n[data-slot='slider'][data-orientation='vertical'] {}\n";

  assert.equal(transformStyles(css).text, css);
});

test('a rule that allowed for the look without a value is for it alone, with --theme', () => {
  const css = "[data-slot='card']:is(:not([data-size]), [data-size='md']) {}";

  assert.equal(transformStyles(css).text, css);
  assert.equal(transformStyles(css, theme).text, "[data-slot='card']:not([data-size]) {}");
  assert.equal(
    transformStyles("[data-slot='card'][data-align='start'] {}", theme).text,
    "[data-slot='card']:not([data-layout]) {}",
  );
});

test('a type has its new name; what is left is said', () => {
  const { text, notes } = transformScript(
    "import type { CardAlign } from '@jobber-space/components/card';\nimport { cardVariants } from '@jobber-space/components/card';\nconst at: CardAlign = 'center';\nconst c = 'group-data-[kind=meta]:p-2';\n",
  );

  assert.match(text, /import type \{ CardLayout \}/);
  assert.match(text, /const at: CardLayout/);
  assert.equal(notes.length, 2);
  assert.match(notes[0], /cardVariants is gone/);
  assert.match(notes[1], /data-kind/);
});

test("a destructive MenuItem says so, and a background is the surface's", () => {
  const cases = [
    ['MenuItem', '<MenuItem tone="danger" onClick={go}>', '<MenuItem destructive onClick={go}>'],
    ['MenuItem', '<MenuItem tone="neutral" onClick={go}>', '<MenuItem onClick={go}>'],
    [
      'MenuLinkItem',
      '<MenuLinkItem render={link} tone={tone}>',
      "<MenuLinkItem render={link} destructive={(tone) === 'danger'}>",
    ],
  ];

  for (const [imports, code, expected] of cases) {
    assert.equal(moved(imports, code).text, expected);
  }

  const { notes } = transformStyles(`[data-slot='diagram-background'][data-variant='lines'] {}`);

  assert.match(notes.join(), /diagram-surface/);
});

test("the tables name the kit's slots", () => {
  const src = new URL('../src/', import.meta.url);
  const code = readdirSync(src, { recursive: true })
    .filter((file) => /\.(tsx?|css)$/.test(file))
    .map((file) => readFileSync(new URL(file, src), 'utf8'))
    .join('\n');

  for (const slot of new Set([...Object.keys(movedAxes), ...Object.keys(unnamedLooks)])) {
    // The diagram's primitive names it, by the part's name alone.
    if (slot !== 'diagram-background') {
      assert.ok(new RegExp(`['"]${slot}['"]`).test(code), slot);
    }
  }
});
