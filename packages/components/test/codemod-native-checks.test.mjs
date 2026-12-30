import assert from 'node:assert/strict';
import { test } from 'node:test';

import { transformScript, transformStyles } from '../codemod/native-checks.mjs';

const kit = '@jobber-space/components';

test('a control that held only its part closes itself, and the part leaves the import', () => {
  const { text, notes } = transformScript(
    `import { Checkbox, CheckboxIndicator } from '${kit}/checkbox';\n` +
      `import { Radio, RadioIndicator, type RadioProps } from '${kit}/radio';\n` +
      `import { Switch, SwitchThumb } from '${kit}/switch';\n` +
      `const a = (\n  <Checkbox\n    checked={a > b}\n    onCheckedChange={(on) => set(on)}\n  >\n    <CheckboxIndicator />\n  </Checkbox>\n);\n` +
      `const b = <Radio value="a"><RadioIndicator /></Radio>;\n` +
      `const c = <Switch id="x">\n  <SwitchThumb />\n</Switch>;\n`,
  );

  assert.equal(
    text,
    `import { Checkbox } from '${kit}/checkbox';\n` +
      `import { Radio } from '${kit}/radio';\nimport type { RadioProps } from '${kit}/radio';\n` +
      `import { Switch } from '${kit}/switch';\n` +
      `const a = (\n  <Checkbox\n    checked={a > b}\n    onCheckedChange={(on) => set(on)} />\n);\n` +
      `const b = <Radio value="a" />;\n` +
      `const c = <Switch id="x" />;\n`,
  );
  assert.deepEqual(notes, []);
});

test('one that already closed itself, and CheckboxGroup, stay as they are', () => {
  const source =
    `import { Checkbox } from '${kit}/checkbox';\nimport { CheckboxGroup } from '${kit}/checkbox-group';\n` +
    `const a = <CheckboxGroup><Checkbox value="a" /></CheckboxGroup>;\n`;

  assert.deepEqual(transformScript(source), { text: source, notes: [] });
});

test('names of the app and another kit are not touched', () => {
  const source = `import { Checkbox, CheckboxIndicator } from '@/ui/checkbox';\nconst a = <Checkbox><CheckboxIndicator /></Checkbox>;\n`;

  assert.deepEqual(transformScript(source), { text: source, notes: [] });
});

test('other children, and a part used some other way, are listed', () => {
  const { text, notes } = transformScript(
    `import { Radio as Dot, RadioIndicator } from '${kit}/radio';\n` +
      `const a = <Dot value="a"><Icon /></Dot>;\nconst b = <Row mark={<RadioIndicator />} />;\n`,
  );

  assert.match(text, /import \{ Radio as Dot, RadioIndicator \}/);
  assert.match(text, /<Dot value="a"><Icon \/><\/Dot>/);
  assert.equal(notes.length, 2);
  assert.match(notes[0], /children in a Dot/);
  assert.match(notes[1], /^RadioIndicator: gone/);
});

test('selectors that find nothing now are listed, in CSS and in a test', () => {
  const source =
    "[data-slot='switch-thumb'] {}\n[data-slot=checkbox-check] {}\ntd:has([role='checkbox']) {}\n[data-slot='checkbox'][aria-checked='mixed'] {}\n";
  const { text, notes } = transformStyles(source);

  assert.equal(text, source);
  assert.equal(notes.length, 4);
  assert.equal(transformScript(`page.locator('[data-slot="switch-thumb"]');`).notes.length, 1);
  assert.deepEqual(transformScript('<div role="checkbox" aria-checked={on} />').notes, []);
});
