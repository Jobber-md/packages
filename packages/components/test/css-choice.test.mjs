import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { AudioPlayer } from '../dist/components/audio-player/audio-player.js';
import { CheckboxGroup } from '../dist/components/checkbox-group/checkbox-group.js';
import { Checkbox } from '../dist/components/checkbox/checkbox.js';
import { Chip, ChipCount, ChipGroup } from '../dist/components/chip/chip.js';
import {
  ChoiceCard,
  ChoiceCardContent,
  ChoiceCardDescription,
  ChoiceCardTitle,
} from '../dist/components/choice-card/choice-card.js';
import { FieldSkeleton } from '../dist/components/field/field-skeleton.js';
import {
  Field,
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldErrors,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from '../dist/components/field/field.js';
import { FieldLegend, FieldSet } from '../dist/components/fieldset/fieldset.js';
import {
  FileDropzone,
  FileDropzoneAction,
  FileDropzoneHint,
  FileDropzoneIcon,
  FileDropzoneTitle,
} from '../dist/components/file-dropzone/file-dropzone.js';
import { RadioGroup } from '../dist/components/radio-group/radio-group.js';
import { Radio } from '../dist/components/radio/radio.js';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '../dist/components/segmented-control/segmented-control.js';
import { Slider } from '../dist/components/slider/slider.js';
import { Switch } from '../dist/components/switch/switch.js';
import { ToggleGroup } from '../dist/components/toggle-group/toggle-group.js';
import { Toggle } from '../dist/components/toggle/toggle.js';

/*
 * The choice controls' looks are CSS keyed on the element's attributes:
 * the axes reach it, defaults too, and a className is the app's alone.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

const tagOf = (html, slot) => html.match(new RegExp(`<[^>]* data-slot="${slot}"[^>]*>`))?.[0];

test('Checkbox: an input of its own slot and state, with no class of the kit', () => {
  const html = render(Checkbox, { defaultChecked: true });

  assert.match(html, /^<input type="checkbox"[^>]*\/>$/);
  assert.match(html, / data-checked=""/);
  assert.match(html, / data-slot="checkbox"/);
  assert.doesNotMatch(html, / class=/);
});

test('Checkbox: three states, one of them neither checked nor unchecked', () => {
  const [on, off, partly] = [true, false, 'indeterminate'].map((checked) =>
    render(Checkbox, { checked }),
  );

  assert.match(on, / checked=""/);
  assert.doesNotMatch(on, / data-(unchecked|indeterminate)=/);
  assert.match(off, / data-unchecked=""/);
  assert.doesNotMatch(off, / (data-)?checked=| data-indeterminate=/);
  assert.match(partly, / data-indeterminate=""/);
  assert.doesNotMatch(partly, / (data-)?checked=| data-unchecked=/);
});

test('Checkbox: a parent says what the group has checked, when it knows every value', () => {
  const parentOf = (defaultValue) =>
    render(
      CheckboxGroup,
      { name: 'days', defaultValue, allValues: ['mon', 'tue'] },
      h(Checkbox, { parent: true, 'data-parent': '' }),
      h(Checkbox, { value: 'mon' }),
      h(Checkbox, { value: 'tue' }),
    );
  const tag = (html) => html.match(/<input[^>]* data-parent=""[^>]*>/)[0];

  assert.match(tag(parentOf(['mon'])), / data-indeterminate=""/);
  assert.match(tag(parentOf(['mon', 'tue'])), / checked=""/);
  assert.match(tag(parentOf([])), / data-unchecked=""/);
  // It sends nothing, and the others go by the group's name.
  assert.doesNotMatch(tag(parentOf([])), / name=/);
  assert.equal(parentOf([]).match(/ name="days"/g).length, 2);
});

test("Checkbox: the app's className as it is", () => {
  assert.match(tagOf(render(Checkbox, { className: 'mt-1' }), 'checkbox'), / class="mt-1"/);
});

test('CheckboxGroup and RadioGroup: their slots, and the className as it is', () => {
  assert.doesNotMatch(render(CheckboxGroup, {}), / class=/);
  assert.match(render(CheckboxGroup, { className: 'gap-3' }), / class="gap-3"/);
  assert.match(render(CheckboxGroup, {}), / data-slot="checkbox-group"/);

  const group = render(RadioGroup, { className: 'flex-row' }, h(Radio, { value: 'a' }));

  assert.match(tagOf(group, 'radio-group'), / class="flex-row"/);
});

test('Radio: an input of its slot, a tile by `variant`; no class of the kit', () => {
  const check = tagOf(
    render(RadioGroup, { defaultValue: 'a' }, h(Radio, { value: 'a' }), h(Radio, { value: 'b' })),
    'radio',
  );

  assert.match(check, /^<input type="radio"/);
  assert.match(check, / checked=""/);
  assert.doesNotMatch(check, / data-variant=/);
  assert.doesNotMatch(check, / class=/);

  const tile = tagOf(
    render(RadioGroup, null, h(Radio, { value: 'a', variant: 'tile', className: 'size-12' })),
    'radio',
  );

  assert.match(tile, / data-variant="tile"/);
  assert.match(tile, / class="size-12"/);
});

test('RadioGroup: its radios share a name, the given one or one of its own', () => {
  const names = (props) =>
    new Set(
      [
        ...render(RadioGroup, props, h(Radio, { value: 'a' }), h(Radio, { value: 'b' })).matchAll(
          / name="([^"]+)"/g,
        ),
      ].map(([, name]) => name),
    );

  assert.deepEqual([...names({ name: 'plan' })], ['plan']);
  assert.equal(names({}).size, 1);
});

test('Radio: outside a RadioGroup it says where it goes', () => {
  assert.throws(() => render(Radio, { value: 'a' }), /RadioGroup/);
});

test('Switch: an input announced as a switch, with no class of the kit', () => {
  const html = render(Switch, { defaultChecked: true, readOnly: true });

  assert.match(html, /^<input role="switch" type="checkbox"[^>]*\/>$/);
  assert.match(html, / data-checked="" data-readonly=""/);
  assert.match(html, / aria-readonly="true"/);
  assert.doesNotMatch(html, / class=/);
  assert.match(render(Switch, { className: 'ms-auto' }), / class="ms-auto"/);
});

test('Toggle: no class of the kit, alone or in a group; the className as it is', () => {
  assert.doesNotMatch(tagOf(render(Toggle, {}, 'B'), 'toggle'), / class=/);
  assert.match(tagOf(render(Toggle, { className: 'w-10' }, 'B'), 'toggle'), / class="w-10"/);

  const group = render(ToggleGroup, {}, h(Toggle, { value: 'list' }, 'List'));

  assert.doesNotMatch(tagOf(group, 'toggle'), / class=/);
});

test('ToggleGroup: its variant on the root, and none when none is given', () => {
  assert.doesNotMatch(tagOf(render(ToggleGroup, {}), 'toggle-group'), / data-variant=/);

  const separate = tagOf(
    render(ToggleGroup, { variant: 'separate', className: 'gap-2' }),
    'toggle-group',
  );

  assert.match(separate, / data-variant="separate"/);
  assert.match(separate, / class="gap-2"/);
});

test('SegmentedControl: no size of its own, the one given on the root; the parts take no class', () => {
  const html = render(
    SegmentedControl,
    { 'aria-label': 'View', defaultValue: 'list' },
    h(SegmentedControlIndicator),
    h(SegmentedControlItem, { value: 'list' }, 'List'),
  );

  assert.doesNotMatch(tagOf(html, 'segmented-control'), / data-size=/);
  assert.doesNotMatch(tagOf(html, 'segmented-control'), / class=/);
  assert.doesNotMatch(tagOf(html, 'segmented-control-item'), / class=/);

  const large = tagOf(
    render(SegmentedControl, { 'aria-label': 'View', size: 'lg', className: 'w-full' }),
    'segmented-control',
  );

  assert.match(large, / data-size="lg"/);
  assert.match(large, / class="w-full"/);
});

test('Slider: its parts by slot, no class of the kit, the className as it is', () => {
  const html = render(Slider, { defaultValue: 40, className: 'max-w-60' });

  assert.match(tagOf(html, 'slider'), / class="max-w-60"/);

  for (const slot of ['slider-control', 'slider-track', 'slider-indicator', 'slider-thumb']) {
    assert.doesNotMatch(tagOf(html, slot), / class=/, slot);
  }
});

test("AudioPlayer: the seek bar's slider parts take slots of their own, not the slider's", () => {
  const html = render(AudioPlayer, { src: '/call.mp3' });

  for (const part of ['', '-control', '-track', '-thumb']) {
    assert.match(html, new RegExp(` data-slot="audio-player-seek${part}"`), part);
  }

  assert.doesNotMatch(html, / data-slot="slider(-control|-track|-thumb)?"/);
});

test('ChipGroup: given nothing it writes its slot alone; the chips take no class', () => {
  const html = render(
    ChipGroup,
    { 'aria-label': 'Categories' },
    h(Chip, { value: 'all' }, 'All', h(ChipCount, null, '29')),
  );

  assert.doesNotMatch(tagOf(html, 'chip-group'), /data-(variant|tone|size)=/);
  assert.doesNotMatch(tagOf(html, 'chip-group'), / class=/);
  assert.doesNotMatch(tagOf(html, 'chip'), / class=/);
  assert.match(html, /<span data-slot="chip-count">29<\/span>/);
});

test('ChipGroup and Chip: the look given, and the className as it is', () => {
  const html = render(
    ChipGroup,
    {
      'aria-label': 'Tabs',
      variant: 'subtle',
      tone: 'neutral',
      size: 'sm',
      className: 'flex-nowrap',
    },
    h(Chip, { value: 'a', className: 'ms-1' }, 'A'),
  );

  assert.match(
    tagOf(html, 'chip-group'),
    / data-variant="subtle" data-tone="neutral" data-size="sm"/,
  );
  assert.match(tagOf(html, 'chip-group'), / class="flex-nowrap"/);
  assert.match(tagOf(html, 'chip'), / class="ms-1"/);
});

test("ChoiceCard: ui-sdk's field parts under slots of their own, still wired to the control", () => {
  const html = render(
    RadioGroup,
    { 'aria-label': 'Order' },
    h(
      ChoiceCard,
      { className: 'sm:col-span-2' },
      h(Radio, { value: 'free' }),
      h(
        ChoiceCardContent,
        null,
        h(ChoiceCardTitle, null, 'Any order'),
        h(ChoiceCardDescription, null, 'Steps open all at once.'),
      ),
    ),
  );

  assert.match(tagOf(html, 'choice-card'), /^<div [^>]*class="sm:col-span-2"/);
  assert.doesNotMatch(html, / data-slot="field(-label|-description)?"/);
  assert.doesNotMatch(tagOf(html, 'choice-card-content'), / class=/);

  const label = tagOf(html, 'choice-card-title');
  const description = tagOf(html, 'choice-card-description');
  const id = (tag) => tag.match(/ id="([^"]+)"/)[1];

  assert.match(label, /^<label /);
  assert.match(description, /^<p /);
  assert.match(tagOf(html, 'radio'), new RegExp(` aria-labelledby="${id(label)}"`));
  assert.match(tagOf(html, 'radio'), new RegExp(` aria-describedby="${id(description)}"`));
});

test('Field: no layout of its own; no part takes a class', () => {
  const html = render(
    FieldGroup,
    null,
    h(
      Field,
      null,
      h(
        FieldContent,
        null,
        h(FieldLabel, null, 'Name'),
        h(FieldDescription, null, 'Shown in emails.'),
      ),
      h(FieldControl),
      h(FieldTitle, null, 'Plan'),
    ),
  );

  assert.doesNotMatch(tagOf(html, 'field'), / data-layout=/);
  assert.doesNotMatch(html, / class=/);

  for (const slot of [
    'field-group',
    'field-content',
    'field-label',
    'field-description',
    'field-control',
    'field-title',
  ]) {
    assert.ok(tagOf(html, slot), slot);
  }
});

test('Field: the layout given, and the className as it is', () => {
  const html = render(Field, {
    layout: 'responsive',
    className: '[--width-field-control:24rem]',
  });

  assert.match(tagOf(html, 'field'), / data-layout="responsive"/);
  assert.match(tagOf(html, 'field'), / class="\[--width-field-control:24rem\]"/);
});

test('FieldErrors: several are a list, by its tag; the className as it is', () => {
  const html = render(
    Field,
    { invalid: true },
    h(FieldErrors, { errors: ['Too short', 'No digit'], className: 'mt-1' }),
  );

  assert.match(
    html,
    /<ul [^>]*class="mt-1"[^>]*data-slot="field-error"|<ul [^>]*data-slot="field-error"[^>]*class="mt-1"/,
  );
});

test('FieldSkeleton, FieldSet and FileDropzone: their slots, and no class of the kit', () => {
  assert.doesNotMatch(render(FieldSkeleton, {}).match(/^<div[^>]*>/)[0], / class=/);
  assert.match(render(FieldSkeleton, {}), /^<div data-slot="field-skeleton"/);

  // The label's and the description's lines in FieldContent's column, their size the CSS's, then the control.
  const field = render(FieldSkeleton, { description: true });

  assert.equal(field.match(/data-slot="text-skeleton"/g).length, 2);
  assert.ok(field.indexOf('field-skeleton-content') < field.indexOf('control-skeleton'));

  const set = render(FieldSet, { className: 'gap-6' }, h(FieldLegend, null, 'Icon'));

  assert.match(tagOf(set, 'field-set'), / class="gap-6"/);
  assert.doesNotMatch(tagOf(set, 'field-legend'), / class=/);

  const zone = render(
    FileDropzone,
    { onFiles() {}, className: 'min-h-40' },
    h(FileDropzoneIcon),
    h(FileDropzoneTitle, null, 'Drop files or ', h(FileDropzoneAction, null, 'choose')),
    h(FileDropzoneHint, null, 'PDF, up to 10 MB'),
  );

  assert.match(tagOf(zone, 'file-input-dropzone'), / class="min-h-40"/);

  for (const slot of [
    'file-input-trigger',
    'file-dropzone-icon',
    'file-dropzone-title',
    'file-dropzone-action',
    'file-dropzone-hint',
  ]) {
    assert.doesNotMatch(tagOf(zone, slot), / class=/, slot);
  }
});
