import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const load = async (component) => import(`../dist/components/${component}/index.js`);

/** Every element of a part's own, by its component: the part, its props, what it stands in. */
const parts = {
  accordion: { name: 'Accordion' },
  alert: { name: 'Alert' },
  'action-bar': { name: 'ActionBar', props: { 'aria-label': 'Chosen', open: true } },
  'audio-player': { name: 'AudioPlayer', props: { src: '' } },
  avatar: { name: 'Avatar' },
  badge: { name: 'Badge' },
  breadcrumb: { name: 'Breadcrumb', props: { 'aria-label': 'Path' } },
  button: { name: 'Button', props: { children: 'Save' } },
  calendar: { name: 'Calendar', props: { defaultValue: '2026-10-30', today: '2026-10-30' } },
  card: { name: 'Card' },
  carousel: { name: 'Carousel', props: { 'aria-label': 'Products' } },
  chart: { name: 'Chart', slot: 'chart-root' },
  'chart-bar': { name: 'ChartBars', slot: 'chart-bars' },
  'chart-column': { name: 'ChartColumns', slot: 'chart-columns' },
  'chart-line': { name: 'ChartLine', props: { values: [1], color: 'red' } },
  checkbox: { name: 'Checkbox' },
  'checkbox-group': { name: 'CheckboxGroup' },
  chip: { name: 'ChipGroup', props: { 'aria-label': 'Status' }, slot: 'chip-group' },
  'choice-card': { name: 'ChoiceCard' },
  'code-block': { name: 'CodeBlock' },
  collapsible: { name: 'Collapsible' },
  'color-picker': { name: 'ColorPicker' },
  command: { name: 'Command' },
  contents: { name: 'Contents', props: { 'aria-label': 'On this page' } },
  'data-list': { name: 'DataList' },
  'date-input': { name: 'DateInput' },
  diagram: { name: 'Diagram', props: { layout: undefined } },
  empty: { name: 'Empty' },
  field: { name: 'Field' },
  fieldset: { name: 'FieldSet', slot: 'field-set' },
  'file-dropzone': { name: 'FileDropzone', props: { onFiles() {} }, slot: 'file-input-dropzone' },
  flag: { name: 'Flag', props: { code: 'MD' } },
  form: { name: 'Form' },
  'icon-tile': { name: 'IconTile' },
  'image-cropper': { name: 'ImageCropper', props: { src: '' } },
  input: { name: 'Input' },
  'input-group': { name: 'InputGroup' },
  kbd: { name: 'Kbd' },
  'link-overlay': { name: 'LinkOverlayLink', slot: 'link-overlay-link' },
  menubar: { name: 'Menubar', props: { 'aria-label': 'Menu' } },
  message: { name: 'Message' },
  meter: { name: 'Meter', props: { 'aria-label': 'Pages', value: 1 } },
  'navigation-menu': { name: 'NavigationMenu', props: { 'aria-label': 'Main' } },
  'otp-input': { name: 'OTPInput', props: { length: 4 } },
  pagination: { name: 'Pagination', props: { count: 3 } },
  'password-input': { name: 'PasswordInput' },
  'phone-input': { name: 'PhoneInput' },
  progress: { name: 'Progress', props: { value: 1 } },
  'progress-ring': { name: 'ProgressRing', props: { value: 1 } },
  radio: { name: 'Radio', props: { value: 'a' } },
  'radio-group': { name: 'RadioGroup' },
  'row-list': { name: 'RowList' },
  'scroll-area': { name: 'ScrollArea' },
  'scroll-fade': { name: 'ScrollFade' },
  'segmented-control': { name: 'SegmentedControl', props: { 'aria-label': 'View' } },
  separator: { name: 'Separator' },
  skeleton: { name: 'Skeleton' },
  'skip-nav': { name: 'SkipNav' },
  slider: { name: 'Slider', props: { 'aria-label': 'Volume' } },
  sortable: { name: 'Sortable', props: { value: { list: [] } } },
  spinner: { name: 'Spinner' },
  status: { name: 'Status' },
  stepper: { name: 'Stepper' },
  switch: { name: 'Switch' },
  table: { name: 'Table' },
  tabs: { name: 'Tabs' },
  'text-link': { name: 'TextLink' },
  textarea: { name: 'Textarea' },
  'time-input': { name: 'TimeInput' },
  toggle: { name: 'Toggle' },
  'toggle-group': { name: 'ToggleGroup', props: { 'aria-label': 'Format' } },
  toolbar: { name: 'Toolbar', props: { 'aria-label': 'Tools' } },
  tree: { name: 'Tree', props: { 'aria-label': 'Files' } },
};

/*
 * An app's lists, with an axis of its own on every part, in the place of the kit's empty ones, as its
 * bundler puts them there (`withVariants`). Before a part is loaded, which reads them once.
 */
const lists = Object.fromEntries(
  Object.entries(parts).map(([component, { slot = component }]) => [
    slot,
    { density: ['compact'] },
  ]),
);

registerHooks({
  resolve: (specifier, context, next) =>
    specifier === '@jobber-space/components/app-variants'
      ? {
          url: `data:text/javascript,${encodeURIComponent(`export const variants = ${JSON.stringify(lists)}`)}`,
          shortCircuit: true,
        }
      : next(specifier, context),
});

/** Those whose element stands in a root of theirs, or in the browser alone; their props are typed. */
const inside = [
  'alert-dialog',
  'autocomplete',
  'combobox',
  'command-trigger',
  'date-picker',
  'date-range-picker',
  'dialog',
  'drawer',
  'hover-card',
  'menu',
  'number-input',
  'popover',
  'select',
  'sidebar',
  'toast',
  'tooltip',
  'tour',
];

const look = {
  variant: 'quiet',
  tone: 'danger',
  size: 'lg',
  layout: 'inline',
  density: 'compact',
};
const written = ['data-variant="quiet"', 'data-tone="danger"', 'data-size="lg"'];

test("a part writes the four axes and one of the app's own on its slot", async () => {
  const { RadioGroup } = await load('radio-group');

  for (const [component, { name, props, slot = component }] of Object.entries(parts)) {
    const { [name]: Part } = await load(component);

    assert.ok(Part, `${component} exports ${name}`);

    const part = h(Part, { ...look, ...props });
    const html = renderToStaticMarkup(component === 'radio' ? h(RadioGroup, null, part) : part);
    const element = html.match(new RegExp(`<[a-z]+ [^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? '';
    // A Diagram's `layout` places its nodes.
    const layout = component === 'diagram' ? [] : ['data-layout="inline"'];

    for (const attribute of [...written, ...layout, 'data-density="compact"']) {
      assert.ok(element.includes(attribute), `${component}: no ${attribute} in ${element || html}`);
    }

    assert.doesNotMatch(html, / density=/, component);
  }
});

test('every component with an element of its own takes a look', () => {
  const src = new URL('../src/components/', import.meta.url);
  const components = readdirSync(src).filter((component) =>
    readdirSync(new URL(`${component}/`, src)).some(
      (file) =>
        file.endsWith('.tsx') &&
        /\bLook</.test(readFileSync(new URL(`${component}/${file}`, src), 'utf8')),
    ),
  );

  // Made of other components, each with its own look: a picker's box, a confirm's dialog, a viewer's.
  const composed = ['date-time-picker', 'discard-changes', 'image-viewer'];

  assert.deepEqual(components, [...Object.keys(parts), ...inside].toSorted());
  assert.deepEqual(
    readdirSync(src).filter((component) => !components.includes(component)),
    composed,
  );
});

test('a look given by hand gives way to the prop', async () => {
  const { Alert } = await load('alert');
  const byHand = { 'data-tone': 'info', 'data-size': 'lg', 'data-density': 'airy' };
  const html = renderToStaticMarkup(h(Alert, { tone: 'danger', density: 'compact', ...byHand }));

  assert.equal(html, '<div data-slot="alert" data-tone="danger" data-density="compact"></div>');
});

test("an axis of the app's own is one part's, and a prop of that name another's", async () => {
  const { AlertTitle } = await load('alert');
  const { AvatarGroupCount } = await load('avatar');

  assert.match(renderToStaticMarkup(h(AlertTitle, { density: 'x' })), / density="x"/);
  assert.match(renderToStaticMarkup(h(AvatarGroupCount, { density: 'x' })), / data-density="x"/);
});

test("a tab shows its Tabs' look, an axis of the app's own too", async () => {
  const { Tabs, TabsList, TabsTab } = await load('tabs');
  const html = renderToStaticMarkup(
    h(
      Tabs,
      { size: 'lg', density: 'compact' },
      h(TabsList, { 'aria-label': 'Views' }, h(TabsTab, { value: 'a' }, 'A')),
    ),
  );
  const tab = html.match(/<button[^>]*data-slot="tabs-tab"[^>]*>/)?.[0] ?? '';

  assert.match(tab, /data-size="lg"/);
  assert.match(tab, /data-density="compact"/);
});

test('the check of the taken names reads every component', () => {
  const check = readFileSync(new URL('../checks/prop-names.ts', import.meta.url), 'utf8');
  // Drawn as an <svg>, whose attributes the list leaves out.
  const drawings = ['chart-line', 'spinner'];

  assert.deepEqual(
    readdirSync(new URL('../src/components/', import.meta.url)).filter(
      (component) => !check.includes(`/components/${component}'`),
    ),
    drawings,
  );
});

/* The popups, which no server renders open, are held to it here. */
test('a part reads its axes under the slot its props are typed by', () => {
  const src = new URL('../src/components/', import.meta.url);
  const wrong = [];

  const files = readdirSync(src, { recursive: true, encoding: 'utf8' });

  for (const file of files.filter((name) => name.endsWith('.tsx'))) {
    const source = readFileSync(new URL(file, src), 'utf8');

    for (const [call, slot] of source.matchAll(/\b(?:with|take)Look\((?:'([^']*)')?/g)) {
      if (slot === undefined || !source.includes(`Look<'${slot}'>`)) {
        wrong.push(`${file}: ${call}`);
      }
    }
  }

  assert.deepEqual(wrong, []);
});

test("a part's skeleton keeps that part's size", async () => {
  const { ButtonSkeleton } = await load('button');

  assert.match(renderToStaticMarkup(h(ButtonSkeleton, { size: 'lg' })), /data-size="lg"/);
});
