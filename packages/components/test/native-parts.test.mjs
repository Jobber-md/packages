import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '../dist/components/accordion/index.js';
import { Avatar, AvatarFallback, AvatarImage } from '../dist/components/avatar/index.js';
import { Button } from '../dist/components/button/index.js';
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  createCollapsibleController,
} from '../dist/components/collapsible/index.js';
import { Field, FieldDescription, FieldError, FieldLabel } from '../dist/components/field/index.js';
import { createInputController, Input } from '../dist/components/input/index.js';
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from '../dist/components/meter/index.js';
import {
  createPopoverController,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '../dist/components/popover/index.js';
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '../dist/components/progress/index.js';
import { Separator } from '../dist/components/separator/index.js';
import { Tabs, TabsList, TabsPanel, TabsTab } from '../dist/components/tabs/index.js';
import { Textarea } from '../dist/components/textarea/index.js';
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from '../dist/components/tooltip/index.js';
import { follow } from '../dist/utils/place.js';
import { applyOpen, connectTrigger, popupOf } from '../dist/utils/popup.js';

/*
 * The parts that no longer stand on ui-sdk's kernel: the server's markup holds what a screen
 * reader and the CSS read, the same attributes ui-sdk's parts gave.
 */

test('a separator is announced with its orientation, a decorative one not at all', () => {
  const line = renderToStaticMarkup(h(Separator));
  const down = renderToStaticMarkup(h(Separator, { orientation: 'vertical' }));
  const quiet = renderToStaticMarkup(h(Separator, { decorative: true }));

  assert.match(line, /role="separator"/);
  assert.match(line, /aria-orientation="horizontal"/);
  assert.match(line, /data-slot="separator"/);
  assert.match(down, /data-orientation="vertical"/);
  assert.match(quiet, /role="none"/);
  assert.doesNotMatch(quiet, /aria-orientation/);
});

test('a separator renders another element, with its state, through render', () => {
  const html = renderToStaticMarkup(
    h(Separator, { render: h('li'), className: (state) => `line-${state.orientation}` }),
  );

  assert.match(html, /^<li /);
  assert.match(html, /class="line-horizontal"/);
});

test('an avatar puts the image in the server markup, over its fallback', () => {
  const html = renderToStaticMarkup(
    h(
      Avatar,
      { size: 'lg' },
      h(AvatarImage, { src: '/ana.png', alt: 'Ana Popescu' }),
      h(AvatarFallback, null, 'AP'),
    ),
  );

  assert.match(html, /data-size="lg" data-slot="avatar"/);
  const image = /<img [^>]*>/.exec(html)?.[0] ?? '';

  assert.match(image, /data-slot="avatar-image"/);
  assert.match(image, /src="\/ana.png"/);
  assert.match(image, /alt="Ana Popescu"/);
  // Its status is read once the page is interactive: none yet, so the image shows when it loads.
  assert.doesNotMatch(html, /data-loading-status/);
  assert.match(html, /data-slot="avatar-fallback">AP</);
});

test('an image without a source is hidden, and the fallback shows', () => {
  const html = renderToStaticMarkup(h(AvatarImage, { alt: '' }));

  assert.match(html, /hidden=""/);
  assert.match(html, /data-loading-status="error"/);
});

test('a progress bar reads its range and formatted value, named by its label', () => {
  const html = renderToStaticMarkup(
    h(
      Progress,
      { value: 33, max: 50, tone: 'success' },
      h(ProgressLabel, null, 'Uploading'),
      h(ProgressValue),
      h(ProgressTrack, null, h(ProgressIndicator)),
    ),
  );

  assert.match(html, /role="progressbar"/);
  assert.match(html, /aria-valuemin="0"/);
  assert.match(html, /aria-valuemax="50"/);
  assert.match(html, /aria-valuenow="33"/);
  assert.match(html, /aria-valuetext="66%"/);
  assert.match(html, /data-tone="success"/);
  assert.match(html, /--progress-value:66%/);
  assert.match(html, /data-progressing=""/);

  const label = /<span id="([^"]+)" data-slot="progress-label"/.exec(html);

  assert.ok(label);
  assert.match(html, new RegExp(`aria-labelledby="${label[1]}"`));
  assert.match(html, /aria-hidden="true" data-slot="progress-value"[^>]*>66%</);
  assert.match(
    html,
    /data-slot="progress-indicator"[^>]* style="inset-inline-start:0;width:var\(--progress-value\)"/,
  );
});

test('an indeterminate bar has no value and no width', () => {
  const html = renderToStaticMarkup(h(Progress, { 'aria-label': 'Loading' }));

  assert.doesNotMatch(html, /aria-valuenow|aria-labelledby|--progress-value/);
  assert.match(html, /data-slot="progress-indicator" data-indeterminate=""/);
});

test('a unit format reads the value itself, a value label replaces it for screen readers', () => {
  const unit = renderToStaticMarkup(
    h(Progress, { value: 3, max: 12, format: { style: 'unit', unit: 'gigabyte' }, locale: 'en' }),
  );
  const label = renderToStaticMarkup(
    h(Progress, {
      value: 3,
      max: 12,
      getValueLabel: (value, { max }) => `${value} of ${max} files`,
    }),
  );

  assert.match(unit, /aria-valuetext="3 GB"/);
  assert.match(label, /aria-valuetext="3 of 12 files"/);
});

const accordion = (props = {}) =>
  renderToStaticMarkup(
    h(
      Accordion,
      { defaultValue: ['score'], ...props },
      h(
        AccordionItem,
        { value: 'score' },
        h(AccordionTrigger, null, 'Passing score'),
        h(AccordionPanel, null, '80%'),
      ),
      h(
        AccordionItem,
        { value: 'attempts' },
        h(AccordionTrigger, { level: 4 }, 'Attempts'),
        h(AccordionPanel, null, 'Three'),
      ),
    ),
  );

test('each accordion trigger sits in a heading and controls its panel', () => {
  const html = accordion();
  const trigger =
    /<h3[^>]*><button type="button" id="([^"]+)" aria-controls="([^"]+)" aria-expanded="true"/.exec(
      html,
    );

  assert.ok(trigger);
  assert.match(
    html,
    new RegExp(`id="${trigger[2]}" role="region" aria-labelledby="${trigger[1]}"`),
  );
  assert.match(html, /<h4[^>]*><button[^>]* aria-expanded="false"/);
  assert.match(html, /data-slot="accordion-icon"/);
  assert.match(html, /<div data-slot="accordion-content">80%<\/div>/);
});

test('a closed panel leaves the page, or stays hidden with keepMounted', () => {
  assert.doesNotMatch(accordion(), /Three/);
  assert.match(
    accordion({ keepMounted: true }),
    /hidden=""[^>]*data-slot="accordion-panel"[^>]*>.*Three/,
  );
  // Findable too: what makes it so is set over `hidden` in the browser.
  assert.match(accordion({ hiddenUntilFound: true }), /hidden=""[^>]*data-slot="accordion-panel"/);
});

test('a disabled accordion keeps its triggers focusable, said disabled', () => {
  const html = accordion({ disabled: true });

  assert.match(html, /aria-disabled="true"/);
  assert.doesNotMatch(html, /<button[^>]* disabled=""/);
});

test('with collapsible off the one open trigger says it cannot be pressed', () => {
  const html = accordion({ collapsible: false });

  assert.match(html, /aria-expanded="true" aria-disabled="true"/);
});

const collapsible = (props = {}, panel = {}) =>
  renderToStaticMarkup(
    h(
      Collapsible,
      props,
      h(CollapsibleTrigger, { className: 'wide' }, 'Advanced'),
      h(CollapsiblePanel, panel, 'Record calls'),
    ),
  );

test('a collapsible trigger says whether its panel is open, and points at it', () => {
  const html = collapsible({ defaultOpen: true });
  const trigger = /<button [^>]*aria-expanded="true" aria-controls="([^"]+)"/.exec(html);

  assert.ok(trigger);
  assert.match(html, new RegExp(`id="${trigger[1]}"[^>]*data-slot="collapsible-panel"`));
  assert.match(html, /<button [^>]*class="group wide"/);
  assert.match(html, /<div data-open="" data-slot="collapsible">/);
});

test('a closed collapsible panel leaves the page, or stays hidden', () => {
  assert.doesNotMatch(collapsible(), /Record calls|aria-controls/);

  for (const panel of [{ keepMounted: true }, { hiddenUntilFound: true }]) {
    assert.match(collapsible({}, panel), /hidden=""[^>]*data-slot="collapsible-panel"/);
  }
});

test('a disabled collapsible keeps its trigger focusable, said disabled', () => {
  const html = collapsible({ disabled: true, open: true });

  assert.match(html, /<button [^>]*aria-disabled="true"/);
  assert.doesNotMatch(html, /<button[^>]* disabled=""/);
  assert.match(html, /Record calls/);
});

test('a collapsible controller on no page changes nothing', () => {
  const controller = createCollapsibleController();

  assert.equal(controller.isOpen(), false);
  assert.equal(controller.open(), false);
});

const tabs = (props = {}) =>
  renderToStaticMarkup(
    h(
      Tabs,
      { defaultValue: 'pending', variant: 'line', ...props },
      h(
        TabsList,
        { 'aria-label': 'Tests by status' },
        h(TabsTab, { value: 'assigned' }, 'Assigned'),
        h(TabsTab, { value: 'pending' }, 'Pending'),
        h(TabsTab, { value: 'done', disabled: true }, 'Done'),
      ),
      h(TabsPanel, { value: 'assigned' }, 'Three assigned'),
      h(TabsPanel, { value: 'pending' }, 'Two pending'),
    ),
  );

test('tabs are a tablist of tabs, the selected one the tab stop, controlling its panel', () => {
  const html = tabs();

  assert.match(
    html,
    /role="tablist" aria-orientation="horizontal"[^>]*aria-label="Tests by status"/,
  );
  assert.match(html, /role="tab"[^>]*aria-selected="false" tabindex="-1"[^>]*>Assigned/);

  const selected =
    /role="tab" id="([^"]+)" aria-controls="([^"]+)" aria-selected="true" tabindex="0"/.exec(html);

  assert.ok(selected);
  assert.match(
    html,
    new RegExp(`role="tabpanel" id="${selected[2]}" aria-labelledby="${selected[1]}"`),
  );
  assert.match(html, /aria-disabled="true"[^>]*data-disabled=""[^>]*>Done/);
  // Only the selected panel is in the page; the look goes on each part.
  assert.doesNotMatch(html, /Three assigned/);
  assert.match(html, /data-variant="line" data-slot="tabs-indicator"/);
});

test('a hidden panel stays in the page with keepMounted', () => {
  const html = renderToStaticMarkup(
    h(
      Tabs,
      { defaultValue: 'a' },
      h(
        TabsList,
        { 'aria-label': 'Views' },
        h(TabsTab, { value: 'a' }, 'A'),
        h(TabsTab, { value: 'b' }, 'B'),
      ),
      h(TabsPanel, { value: 'b', keepMounted: true }, 'Panel B'),
    ),
  );

  assert.match(html, /hidden=""[^>]*>Panel B/);
});

test('a button rendered as a link stays a link: no type, a disabled one only said so', () => {
  const link = renderToStaticMarkup(h(Button, { render: h('a', { href: '/tests' }) }, 'Tests'));
  const off = renderToStaticMarkup(
    h(Button, { render: h('a', { href: '/tests' }), disabled: true }, 'Tests'),
  );

  assert.match(link, /^<a /);
  assert.doesNotMatch(link, /type=/);
  assert.match(off, /aria-disabled="true"/);
  assert.match(off, /data-disabled=""/);
});

test('a disabled button focusable when disabled keeps the Tab order', () => {
  const html = renderToStaticMarkup(
    h(Button, { disabled: true, focusableWhenDisabled: true }, 'Delete'),
  );

  assert.doesNotMatch(html, / disabled=""/);
  assert.match(html, /aria-disabled="true"/);
});

/** The attributes of the first element with the slot, as a map. */
function attributesOf(html, slot) {
  const tag = html.match(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"[^>]*>`))?.[0];

  if (!tag) {
    return null;
  }

  return Object.fromEntries(
    [...tag.matchAll(/([a-z-]+)(?:="([^"]*)")?/g)]
      .slice(1)
      .map(([, name, value]) => [name, value ?? '']),
  );
}

test('a closed tooltip is in the page, hidden, a manual popover the trigger names itself by', () => {
  const html = renderToStaticMarkup(
    h(
      Tooltip,
      { type: 'label' },
      h(TooltipTrigger, null, 'B'),
      h(TooltipContent, null, 'Bold', h(TooltipArrow)),
    ),
  );

  const content = attributesOf(html, 'tooltip-content');

  assert.equal(content.role, 'tooltip');
  assert.equal(content.popover, 'manual');
  assert.equal(content.hidden, '');
  assert.equal(content['data-closed'], '');
  assert.match(content.style, /display:none/);
  assert.match(html, new RegExp(`<button [^>]*aria-labelledby="${content.id}"`));
  assert.equal(attributesOf(html, 'tooltip-arrow')['aria-hidden'], 'true');
});

test('a closed popover leaves the page; its trigger says what it opens', () => {
  const html = renderToStaticMarkup(
    h(Popover, null, h(PopoverTrigger, null, 'Open'), h(PopoverContent, null, 'Inside')),
  );

  const trigger = attributesOf(html, 'popover-trigger');

  assert.equal(trigger['aria-haspopup'], 'dialog');
  assert.equal(trigger['aria-expanded'], 'false');
  assert.equal(trigger.type, 'button');
  assert.equal(trigger['data-closed'], '');
  assert.ok(trigger.id);
  assert.doesNotMatch(html, /popover-content/);
});

test('an open popover is a manual popover dialog the trigger controls', () => {
  const html = renderToStaticMarkup(
    h(
      Popover,
      { defaultOpen: true },
      h(PopoverTrigger, null, 'Open'),
      h(
        PopoverContent,
        { keepMounted: true },
        h(PopoverTitle, null, 'Materials'),
        h(PopoverDescription, null, 'Read chapter 3.'),
      ),
    ),
  );

  const content = attributesOf(html, 'popover-content');

  assert.equal(content.role, 'dialog');
  assert.equal(content.popover, 'manual');
  assert.equal(content.tabindex, '-1');
  assert.equal(content['data-presentation'], 'popover');
  assert.equal(content['data-open'], '');
});

test("the parts without behaviour load where React has no hooks: a server component's", () => {
  const script = `
    const popover = await import('./dist/components/popover/popover-parts.js');
    const tooltip = await import('./dist/components/tooltip/tooltip-arrow.js');

    for (const Part of [...Object.values(popover), ...Object.values(tooltip)]) {
      console.log(Part({ children: 'Text' }).props['data-slot']);
    }
  `;

  const slots = execFileSync(
    process.execPath,
    ['--conditions=react-server', '--input-type=module', '--eval', script],
    { cwd: new URL('..', import.meta.url), encoding: 'utf8' },
  );

  assert.deepEqual(slots.trim().split('\n').toSorted(), [
    'popover-arrow',
    'popover-description',
    'popover-footer',
    'popover-header',
    'popover-title',
    'tooltip-arrow',
  ]);

  for (const file of ['popover/popover-parts.js', 'tooltip/tooltip-arrow.js']) {
    const code = readFileSync(new URL(`../dist/components/${file}`, import.meta.url), 'utf8');

    assert.doesNotMatch(code, /^['"]use client['"]/, file);
  }
});

test('a popup open before its trigger is on the page stands against it once it comes', () => {
  const controller = createPopoverController();
  const popup = popupOf(controller);
  const trigger = {};

  controller.setOpen(true);
  assert.equal(popup.store.get().trigger, null);

  const disconnect = connectTrigger(popup, trigger);

  assert.equal(popup.store.get().open, true);
  assert.equal(popup.store.get().trigger, trigger);

  // A second trigger doesn't take it over, and one that left is not stood against again.
  const other = {};

  connectTrigger(popup, other);
  assert.equal(popup.store.get().trigger, trigger);

  controller.setOpen(false);
  disconnect();
  controller.setOpen(true);
  assert.equal(popup.store.get().trigger, other);
});

test('a popup opened by code takes its first trigger, but not over an anchor of its own', () => {
  const anchored = createPopoverController();
  const trigger = {};

  connectTrigger(popupOf(anchored), trigger);
  void anchored.open({ anchor: { x: 10, y: 10 } });
  assert.equal(popupOf(anchored).store.get().trigger, null);

  const controlled = popupOf(createPopoverController());

  connectTrigger(controlled, trigger);
  applyOpen(controlled, true);
  assert.equal(controlled.store.get().trigger, trigger);
});

test('a popup with no anchor yet waits for it, one whose anchor is gone is told so', () => {
  const view = { addEventListener() {}, removeEventListener() {} };
  const popup = { ownerDocument: { defaultView: view, querySelector: () => null } };
  const before = globalThis.ResizeObserver;
  const beforeElement = globalThis.Element;
  const beforeCancel = globalThis.cancelAnimationFrame;
  let lost = 0;

  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  globalThis.Element = class {};
  globalThis.cancelAnimationFrame = () => {};

  try {
    follow(
      popup,
      () => null,
      {},
      () => (lost += 1),
    )();
    assert.equal(lost, 0);

    follow(
      popup,
      () => '#gone',
      {},
      () => (lost += 1),
    )();
    assert.equal(lost, 1);
  } finally {
    globalThis.ResizeObserver = before;
    globalThis.Element = beforeElement;
    globalThis.cancelAnimationFrame = beforeCancel;
  }
});

test('an input says its state by attributes, and to the functions that read it', () => {
  const html = renderToStaticMarkup(
    h(Input, {
      defaultValue: 'Ana',
      readOnly: true,
      required: true,
      className: ({ filled, disabled }) => `filled-${filled} disabled-${disabled}`,
    }),
  );

  const input = attributesOf(html, 'input');

  assert.equal(input.value, 'Ana');
  assert.equal(input['data-filled'], '');
  assert.equal(input['data-readonly'], '');
  assert.equal(input['data-required'], '');
  assert.equal(input['data-disabled'], undefined);
  assert.equal(input.class, 'filled-true disabled-false');
  assert.equal(attributesOf(renderToStaticMarkup(h(Input)), 'input')['data-filled'], undefined);
});

test("a field's own value wins over its default, an empty one too", () => {
  const html = renderToStaticMarkup(h(Input, { value: '', defaultValue: 'Ana' }));

  assert.doesNotMatch(html, /Ana|data-filled/);
});

test('an input and a textarea in a Field take its name, label, description and error', () => {
  for (const [part, slot] of [
    [Input, 'input'],
    [Textarea, 'textarea'],
  ]) {
    const html = renderToStaticMarkup(
      h(
        Field,
        { name: 'about', invalid: true, disabled: true },
        h(FieldLabel, null, 'About'),
        h(part, { 'aria-describedby': 'more' }),
        h(FieldDescription, null, 'A few words'),
        h(FieldError, { match: true }, 'Too short'),
      ),
    );

    const control = attributesOf(html, slot);

    assert.equal(control.name, 'about');
    assert.equal(control.disabled, '');
    assert.equal(control['data-disabled'], '');
    assert.equal(control['aria-invalid'], 'true');
    assert.equal(control['aria-labelledby'], attributesOf(html, 'field-label').id);
    assert.match(control['aria-describedby'], /^more /);
  }
});

test('a controller of a field not in the page changes nothing', () => {
  const controller = createInputController();

  assert.equal(controller.getValue(), '');
  assert.equal(controller.setValue('Ana'), false);
  assert.equal(controller.clear(), false);
  assert.doesNotThrow(() => controller.focus());
});

test('a textarea grows with its text in the server markup already, unless told not to', () => {
  assert.match(renderToStaticMarkup(h(Textarea)), /style="field-sizing:content"/);
  assert.doesNotMatch(renderToStaticMarkup(h(Textarea, { autoResize: false })), /style=/);
});

const meter = (props, ...children) =>
  renderToStaticMarkup(h(Meter, { locale: 'en', ...props }, ...children));

test('a meter announces its range and value, named by its label', () => {
  const html = meter(
    { value: 12, max: 20, format: { style: 'unit', unit: 'gigabyte' } },
    h(MeterLabel, null, 'Storage'),
    h(MeterValue),
    h(MeterTrack, null, h(MeterIndicator)),
  );

  const root = attributesOf(html, 'meter');

  assert.match(html, /^<div role="meter"/);
  assert.equal(root['aria-valuemin'], '0');
  assert.equal(root['aria-valuemax'], '20');
  assert.equal(root['aria-valuenow'], '12');
  assert.equal(root['aria-valuetext'], '12 GB');
  assert.equal(root['aria-labelledby'], attributesOf(html, 'meter-label').id);
  assert.match(html, /aria-hidden="true"[^>]*data-slot="meter-value"[^>]*>12 GB</);
  assert.match(attributesOf(html, 'meter-indicator').style, /width:60%/);
});

test('a meter stops at its ends, and one with no range is empty or full', () => {
  const over = attributesOf(meter({ value: 150, 'aria-label': 'Seats' }), 'meter');

  assert.equal(over['aria-valuenow'], '100');
  assert.equal(over['aria-valuetext'], '100%');
  assert.equal(over['aria-labelledby'], undefined);

  assert.match(meter({ value: 0, max: 0 }), /width:100%/);
  assert.match(meter({ value: Number.NaN }), /width:0%/);
});

test('a meter reads out what getValueLabel makes of its value', () => {
  const getValueLabel = (value, { max }) => `${value} of ${max} seats`;

  assert.match(meter({ value: 3, max: 12, getValueLabel }), /aria-valuetext="3 of 12 seats"/);
});
