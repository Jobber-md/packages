import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { CheckboxGroup } from '../dist/components/checkbox-group/checkbox-group.js';
import { Checkbox } from '../dist/components/checkbox/checkbox.js';
import { RadioGroup } from '../dist/components/radio-group/radio-group.js';
import { Radio } from '../dist/components/radio/radio.js';
import { Switch } from '../dist/components/switch/switch.js';

/*
 * The choice controls' looks are CSS keyed on the element's attributes (checkbox.css, radio.css …):
 * the axes reach it, defaults too, and a className is the app's alone.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

const classOf = (html, slot) => html.match(new RegExp(`<[^>]* data-slot="${slot}"[^>]*>`))?.[0];

test('Checkbox: no class of the kit on its parts; the glyphs take slots of their own', () => {
  const html = render(Checkbox, { defaultChecked: true });

  assert.doesNotMatch(classOf(html, 'checkbox'), / class=/);
  assert.doesNotMatch(classOf(html, 'checkbox-indicator'), / class=/);
  assert.match(html, /<svg [^>]*data-slot="checkbox-check"/);
  assert.match(html, /<svg [^>]*data-slot="checkbox-dash"/);
});

test("Checkbox: the app's className as it is", () => {
  assert.match(classOf(render(Checkbox, { className: 'mt-1' }), 'checkbox'), / class="mt-1"/);
});

test('CheckboxGroup and RadioGroup: their slots, and the className as it is', () => {
  assert.doesNotMatch(render(CheckboxGroup, {}), / class=/);
  assert.match(render(CheckboxGroup, { className: 'gap-3' }), / class="gap-3"/);
  assert.match(render(CheckboxGroup, {}), / data-slot="checkbox-group"/);

  const group = render(RadioGroup, { className: 'flex-row' }, h(Radio, { value: 'a' }));

  assert.match(classOf(group, 'radio-group'), / class="flex-row"/);
});

test('Radio: a check by default, a tile by `appearance`; no class of the kit', () => {
  const check = render(RadioGroup, { defaultValue: 'a' }, h(Radio, { value: 'a' }));

  assert.match(classOf(check, 'radio'), / data-appearance="check"/);
  assert.doesNotMatch(classOf(check, 'radio'), / class=/);
  assert.match(check, / data-slot="radio-indicator"/);

  const tile = render(
    RadioGroup,
    null,
    h(Radio, { value: 'a', appearance: 'tile', className: 'size-12' }, 'A'),
  );

  assert.match(classOf(tile, 'radio'), / data-appearance="tile"/);
  assert.match(classOf(tile, 'radio'), / class="size-12"/);
  assert.doesNotMatch(tile, /radio-indicator/);
});

test('Switch: its thumb by default, and no class of the kit', () => {
  const html = render(Switch, {});

  assert.doesNotMatch(classOf(html, 'switch'), / class=/);
  assert.match(html, / data-slot="switch-thumb"/);
  assert.match(classOf(render(Switch, { className: 'ms-auto' }), 'switch'), / class="ms-auto"/);
});
