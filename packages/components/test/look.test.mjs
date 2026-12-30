import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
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
  'data-density': 'compact',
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

    // A PhoneInput gives its attributes to its input, so its type takes no axis of an app's own.
    const own = component === 'phone-input' ? [] : ['data-density="compact"'];

    for (const attribute of [...written, ...layout, ...own]) {
      assert.ok(element.includes(attribute), `${component}: no ${attribute} in ${element || html}`);
    }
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

test('a look given by hand gives way to the prop, a passed axis of its own does not', async () => {
  const { Alert } = await load('alert');
  const html = renderToStaticMarkup(
    h(Alert, { tone: 'danger', 'data-tone': 'info', 'data-size': 'lg', 'data-density': 'compact' }),
  );

  assert.equal(html, '<div data-slot="alert" data-tone="danger" data-density="compact"></div>');
});

test("a part's skeleton keeps that part's size", async () => {
  const { ButtonSkeleton } = await load('button');

  assert.match(renderToStaticMarkup(h(ButtonSkeleton, { size: 'lg' })), /data-size="lg"/);
});
