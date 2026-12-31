import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkVariants } from '../dist/check-variants/index.js';

const button = { button: { variant: ['ghost'], size: ['sm'] } };

test('a value with its rule, flat, nested, in an :is() or under an at-rule, passes', () => {
  const written = [
    `[data-slot='button'][data-variant='ghost'] {} [data-slot="button"][data-size=sm] {}`,
    `[data-slot='button'] { color: red; &[data-variant='ghost'] {} &:where([data-size='sm']) {} }`,
    `:is([data-slot='link'], [data-slot='button']) {
      @media (hover: hover) { &:is(:not([data-variant]), [data-variant='ghost']):hover {} }
      &[data-size='sm'] {}
    }`,
    `[data-slot='button']:where([data-variant='ghost'], [data-size='sm']) > svg {}`,
    `@layer components { [data-slot='card'] [data-slot='button'][data-variant='ghost'] {} }
     [data-size='sm'] {}`,
    // An element whose slot isn't said may be the part's: a tag, a variant of Tailwind's.
    `button[data-variant='ghost'] {} @custom-variant small { &:is([data-size='sm']) { @slot; } }`,
  ];

  for (const css of written) {
    assert.deepEqual(checkVariants(button, css), [], css);
  }
});

test('a value with no rule of its own part is named', () => {
  const written = [
    // Another part's.
    `[data-slot='card'][data-size='sm'] {}`,
    `[data-slot='card'][data-size='sm'] [data-slot='button'] {}`,
    `[data-slot='card'] { [data-slot='button'] {} &[data-size='sm'] {} }`,
    // What it isn't, what is in it, a comment, a string.
    `[data-slot='button']:not([data-size='sm']) {}`,
    `[data-slot='button']:has([data-size='sm']) {}`,
    `/* [data-slot='button'][data-size='sm'] {} */`,
    `[data-slot='x'] { content: "[data-slot='button'][data-size='sm'] {"; }`,
    `[data-slot='card']:is([data-size='sm'], [data-size='lg']) {}`,
  ];

  for (const css of written) {
    assert.deepEqual(
      checkVariants({ button: { size: ['sm'] } }, css),
      ["button: no rule for [data-size='sm']"],
      css,
    );
  }
});

test('a rule for a value nobody can write is named, a shared one while no part has it', () => {
  const css = `:is([data-slot='button'], [data-slot='copy-button']) {
    &[data-variant='ghost'] {} &[data-size='sm'] {} &[data-size='lg'] {}
  }`;

  assert.deepEqual(checkVariants({ ...button, 'copy-button': {} }, css), [
    "button, copy-button: a rule for [data-size='lg'], which isn't listed",
  ]);
});

test("a value that is the slot's own look has a rule of its own, or isn't listed", () => {
  const css = `[data-slot='button'] { &:is([data-size='sm'], :not([data-size])) {} }`;
  const size = ['sm', 'md'];

  assert.deepEqual(checkVariants({ button: { size } }, css), [
    "button: no rule for [data-size='md']",
  ]);
  assert.deepEqual(checkVariants({ button: { size: ['sm'] } }, css), []);
});

test('a value a rule only leaves out, or finds in another part, is read too', () => {
  const css = `[data-slot='button']:not([data-variant='ghots'], [data-variant='ghost']) {}
    [data-slot='card']:has(> [data-slot='button'][data-size='sm']) {}`;

  assert.deepEqual(checkVariants(button, css), [
    "button: no rule for [data-variant='ghost']",
    "button: a rule for [data-variant='ghots'], which isn't listed",
  ]);
});

test('a cell by its tag is a cell, not any part, and an element of the app is none', () => {
  const css = `[data-slot='table'] { td[data-variant='name'] {} td[data-variant='nmae'] {} }
    figure[data-size='small'] {} .app-panel[data-size='wide'] {}`;
  const cell = { variant: ['name'] };

  assert.deepEqual(checkVariants({ 'table-cell': cell, 'table-head': cell }, css), [
    "table-head: no rule for [data-variant='name']",
    "table-cell: a rule for [data-variant='nmae'], which isn't listed",
  ]);
});

test('a value no part has is named where the rule says no slot', () => {
  const css = `[data-tone='dagner']:hover {} [data-variant='ghost'] {}
    @custom-variant small { &:is([data-size='sm'], [data-size='ms']) { @slot; } }`;

  assert.deepEqual(checkVariants({ tone: [], ...button }, css), [
    "any part: a rule for [data-tone='dagner'], which isn't listed",
    "any part: a rule for [data-size='ms'], which isn't listed",
  ]);
});

test("a comment's apostrophe inside a list hides nothing", () => {
  const css = `:is(/* the kit's */ [data-slot='button']) { &[data-variant='ghost'] {} }
    [data-slot='button'][data-size='sm'] { content: '/*'; } [data-slot='button'][data-size='l'] {}`;

  assert.deepEqual(checkVariants(button, css), [
    "button: a rule for [data-size='l'], which isn't listed",
  ]);
});

test('a tone for every part has a rule that names none, and a part of its own list its rule', () => {
  const every = `[data-tone='danger'] {} [data-slot='button'][data-tone='danger'] {}`;
  const buttons = `[data-slot='button'][data-tone='danger'] {} .legend[data-tone='danger'] {}`;
  const missing = "no rule for [data-tone='danger']";

  assert.deepEqual(checkVariants({ tone: ['danger'], button: {} }, every), []);
  assert.deepEqual(checkVariants({ tone: ['danger'], button: {} }, buttons), [`tone: ${missing}`]);

  const own = { tone: [], button: { tone: ['danger'] }, badge: { tone: ['danger'] } };

  assert.deepEqual(checkVariants(own, every), []);
  assert.deepEqual(checkVariants(own, buttons), [`badge: ${missing}`]);
});

test("the tone the others are told from is each part's own look", () => {
  const css = `[data-slot='badge'][data-tone]:not(:where([data-tone='neutral'])) {}`;

  assert.deepEqual(checkVariants({ tone: ['neutral'], badge: {} }, css), []);
  assert.deepEqual(checkVariants({ tone: [], badge: { tone: ['neutral'] } }, css), []);
  assert.deepEqual(checkVariants({ tone: ['info'], badge: {} }, css), [
    "tone: no rule for [data-tone='info']",
    "badge: a rule for [data-tone='neutral'], which isn't listed",
  ]);
});

test('a layout is a look of its own, beside the variant', () => {
  const css = `[data-slot='empty'] { &[data-layout='inline'] {} &[data-variant='muted'] {} }`;

  assert.deepEqual(checkVariants({ empty: { layout: ['inline'], variant: ['muted'] } }, css), []);
  assert.deepEqual(checkVariants({ empty: { layout: ['row'], variant: ['muted'] } }, css), [
    "empty: no rule for [data-layout='row']",
    "empty: a rule for [data-layout='inline'], which isn't listed",
  ]);
});

test('any name is an axis, whatever the app calls it', () => {
  const css = `[data-slot='alert'] { &[data-density='compact'] {} &[data-density='wide'] {} }
    [data-slot='card'][data-density='compact'] {} [data-corner='round'] {}`;
  const alert = { density: ['compact', 'airy'] };

  assert.deepEqual(checkVariants({ alert, card: {} }, css), [
    "alert: no rule for [data-density='airy']",
    "alert: a rule for [data-density='wide'], which isn't listed",
    "card: a rule for [data-density='compact'], which isn't listed",
  ]);
  assert.deepEqual(checkVariants({ card: { density: ['compact'], corner: ['round'] } }, css), []);
});

test('a part that shows the look of another counts as it, by any axis', () => {
  const css = `[data-slot='tabs-tab'][data-density='compact'] {}
    [data-slot='tabs-list'][data-density='airy'] {} [data-slot='badge-skeleton'][data-rounded='full'] {}`;
  const lists = { tabs: { density: ['compact', 'airy'] }, badge: { rounded: ['full'] } };

  assert.deepEqual(checkVariants(lists, css), []);
});

test('a list for every part may be of any axis', () => {
  const css = `[data-density='compact'] {} [data-slot='card'][data-density='wide'] {}`;

  assert.deepEqual(checkVariants({ density: ['compact', 'airy'], card: {} }, css), [
    "density: no rule for [data-density='airy']",
    "card: a rule for [data-density='wide'], which isn't listed",
  ]);
  assert.deepEqual(checkVariants({ 'tour-content': { layout: ['wide'] } }, ''), [
    "tour-content: 'layout' is how it places what is in it, so it can't be an axis there",
  ]);
  assert.deepEqual(checkVariants({ open: ['wide'] }, css), [
    "any part: data-open is a state's, so 'open' can't be an axis",
  ]);
});

test("a name that is a state, a prop's or no attribute is no axis", () => {
  const css = `[data-slot='alert'][data-open] {} [data-slot='alert'][data-side='left'] {}`;

  assert.deepEqual(
    checkVariants({ alert: { side: ['left'], title: ['large'], rowGap: ['wide'] } }, css),
    [
      "alert: data-side is a state's, so 'side' can't be an axis",
      "alert: 'title' is a prop's name already, so it can't be an axis",
      "alert: 'rowGap' can't be an axis, as data-* is written in kebab-case",
    ],
  );
});
