import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { defaults, transformScript, transformStyles } from '../codemod/defaults.mjs';

const css = (source) => transformStyles(source).text;

test('a default on a slot allows for a part without the attribute, whichever comes first', () => {
  assert.equal(
    css(`[data-slot='card'][data-variant='outline'] { a: b; }`),
    `[data-slot='card']:is(:not([data-variant]),[data-variant='outline']) { a: b; }`,
  );
  assert.equal(
    css(`div.x[data-size="md"][data-slot="table"]:hover td { a: b; }`),
    `div.x:is(:not([data-size]),[data-size="md"])[data-slot="table"]:hover td { a: b; }`,
  );
});

test('another value, another part and a part inside stay as they are', () => {
  for (const source of [
    `[data-slot='card'][data-variant='plain'] { a: b; }`,
    `[data-slot='own-card'][data-variant='outline'] { a: b; }`,
    `[data-slot='card'] .own[data-variant='outline'] { a: b; }`,
    `[data-slot='card'] [data-variant='outline'] { a: b; }`,
    `[data-slot='card']:has([data-size='md']) { a: b; }`,
    `[data-size='md'] [data-slot='card'] { a: b; }`,
  ]) {
    assert.equal(css(source), source);
  }
});

test('a default inside :not() is still the default', () => {
  assert.equal(
    css(`[data-slot='tabs-tab']:not([data-variant='segmented']) { a: b; }`),
    `[data-slot='tabs-tab']:not(:is(:not([data-variant]),[data-variant='segmented'])) { a: b; }`,
  );
});

test('a nested rule is its parent’s, through a state and an at-rule', () => {
  const source = `
[data-slot='badge'] {
  /* { [data-size='sm'] } */
  &:hover {
    @media (hover: hover) {
      &[data-size='sm'] { a: b; }
    }
  }
  & > .own { &[data-size='sm'] { a: b; } }
  &[data-size='md'] { content: '}'; }
}
.own { &[data-size='sm'] { a: b; } }
`;

  assert.equal(
    css(source),
    source.replace(`      &[data-size='sm']`, `      &:is(:not([data-size]),[data-size='sm'])`),
  );
});

test('run again, it changes nothing', () => {
  const once = css(`
[data-slot='badge'][data-size='sm'][data-tone='neutral'] { &[data-variant='subtle'] { a: b; } }
[data-slot='input']:is(:not([data-size]), [data-size='md']) { a: b; }
`);

  assert.equal(css(once), once);
  assert.match(once, /\[data-slot='input'\]:is\(:not\(\[data-size\]\), \[data-size='md'\]\) \{/);
});

test('a slot renamed is written under its new name', () => {
  assert.equal(
    css(`[data-slot='phone-input-globe'], button[data-action-bar-clear] { a: b; }`),
    `[data-slot='phone-input-globe-icon'], button[data-slot='action-bar-clear'] { a: b; }`,
  );
  assert.equal(
    css(`[data-editor-part="media-tool"]:hover { a: b; }`),
    `[data-slot="text-editor-media-tool"]:hover { a: b; }`,
  );
});

test("a script's strings: a query, and a class of Tailwind's without a space", () => {
  assert.equal(
    transformScript(`page.locator('[data-slot="badge"][data-tone="neutral"]');\n`).text,
    `page.locator('[data-slot="badge"]:is(:not([data-tone]),[data-tone="neutral"])');\n`,
  );
  assert.equal(
    transformScript(`const c = '[&_[data-slot=card][data-size=md]]:p-2 [&_a]:x';\n`).text,
    `const c = '[&_[data-slot=card]:is(:not([data-size]),[data-size=md])]:p-2 [&_a]:x';\n`,
  );
});

test('a separate ToggleGroup of one choice stays deselectable', () => {
  const kit = `import { ToggleGroup } from '@jobber-space/components/toggle-group';\n`;
  const move = (tag) => transformScript(kit + tag).text.slice(kit.length);

  assert.equal(
    move(`<ToggleGroup variant="separate" value={v}>`),
    `<ToggleGroup deselectable variant="separate" value={v}>`,
  );

  for (const tag of [
    `<ToggleGroup variant="separate" multiple>`,
    `<ToggleGroup variant="separate" deselectable={false}>`,
    `<ToggleGroup value={v}>`,
  ]) {
    assert.equal(move(tag), tag);
  }
});

test('it lists what breaks quietly and only a person can tell', () => {
  assert.match(
    transformScript(
      `import { Card } from '@jobber-space/components/card';\n<Card className="data-[size=md]:p-9" />;\n`,
    ).notes.join(),
    /data-\[size=md\]: on Card/,
  );
  assert.match(
    transformStyles(`[data-slot='dialog-close-button'] svg { a: b; }`).notes.join(),
    /dialog-close-icon/,
  );
  assert.match(
    transformStyles(`[data-slot='tour-content'] > [data-slot='button'] { a: b; }`).notes.join(),
    /a button in tour-content/,
  );
  assert.deepEqual(transformStyles(`[data-slot='card'] [data-slot='button'] { a: b; }`).notes, []);
});

/* A slot renamed in the kit would leave the table naming nothing. */
test('every part of the table is there', () => {
  const folders = ['../src/components/', '../../editor/src/'];

  const source = folders
    .flatMap((folder) =>
      readdirSync(new URL(folder, import.meta.url), { recursive: true })
        .filter((file) => /\.tsx?$/.test(file))
        .map((file) => readFileSync(new URL(folder + file, import.meta.url), 'utf8')),
    )
    .join('\n');

  // ui-sdk names these two parts itself, and the kit's diagram its background, by the part's name alone.
  const own = Object.keys(defaults).filter(
    (slot) => !['combobox-chips', 'diagram-background', 'navigation-menu-trigger'].includes(slot),
  );

  assert.deepEqual(
    own.filter((slot) => !new RegExp(`['"]${slot}['"]`).test(source)),
    [],
  );
});
