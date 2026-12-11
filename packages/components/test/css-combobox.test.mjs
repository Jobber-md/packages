import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Dialog } from '@ui-sdk/react/dialog';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Autocomplete, AutocompleteInput } from '../dist/components/autocomplete/autocomplete.js';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxInput,
} from '../dist/components/combobox/combobox.js';
import {
  CommandTrigger,
  CommandTriggerPlaceholder,
} from '../dist/components/command-trigger/command-trigger.js';

/*
 * Combobox, Autocomplete and CommandTrigger draw their look from their CSS files, keyed on the
 * elements' slots and data attributes: these hold what the CSS reads.
 */

const render = (type, props, ...children) => renderToStaticMarkup(h(type, props, ...children));

/* The markup without icons, whose classes are lucide's own. */
const withoutIcons = (html) => html.replace(/<svg[^>]*>/g, '');

test("ComboboxInput: md by default, its size on the input, no class of the kit's", () => {
  const html = render(Combobox, { items: ['a'] }, h(ComboboxInput, { 'aria-label': 'Fruit' }));

  assert.match(html, /<div data-slot="combobox-input-group"><input data-size="md"/);
  assert.match(html, /data-slot="combobox-trigger"/);
  assert.doesNotMatch(withoutIcons(html), / class=/);
  assert.match(
    render(Combobox, { items: ['a'] }, h(ComboboxInput, { size: 'lg', 'aria-label': 'Fruit' })),
    /<input data-size="lg"/,
  );
});

test('ComboboxChips: its size on the frame, the input and its buttons its direct children', () => {
  const html = render(
    Combobox,
    { items: ['a'], multiple: true, defaultValue: ['a'] },
    h(
      ComboboxChips,
      { size: 'sm', className: 'w-64' },
      h(ComboboxChip, { removeLabel: 'Remove' }, 'a'),
      h(ComboboxInput, { 'aria-label': 'Fruit', showTrigger: true }),
    ),
  );

  // combobox.css reaches the input and its buttons among chips as `[data-slot='combobox-chips'] > *`.
  assert.match(html, /^<div data-size="sm" class="w-64" data-slot="combobox-chips"/);
  assert.match(
    html,
    /<\/div><input data-size="md"[^>]*data-slot="combobox-input"[^>]*><button[^>]*data-slot="combobox-trigger"/,
  );
  assert.doesNotMatch(withoutIcons(html).replace(' class="w-64"', ''), / class=/);
});

test('AutocompleteInput: md by default, its size on the input', () => {
  assert.match(
    render(Autocomplete, { items: ['a'] }, h(AutocompleteInput, { 'aria-label': 'City' })),
    /<input data-size="md"[^>]*data-slot="autocomplete-input"/,
  );
});

test("CommandTrigger: a slot of its own, not a dialog's trigger, and its variant", () => {
  const html = render(
    Dialog,
    null,
    h(CommandTrigger, { variant: 'outline' }, h(CommandTriggerPlaceholder, null, 'Search')),
  );

  assert.match(html, /<button data-variant="outline" data-slot="command-trigger"/);
  assert.match(html, /<span data-slot="command-trigger-placeholder">Search<\/span>/);
  assert.match(render(Dialog, null, h(CommandTrigger)), /data-variant="raised"/);
});
