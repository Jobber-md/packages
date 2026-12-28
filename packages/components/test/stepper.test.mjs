import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '../dist/components/stepper/stepper.js';

const steps = ['address', 'delivery', 'payment'];

const stepper = (props, trigger = h(StepperTrigger)) =>
  renderToStaticMarkup(
    h(
      Stepper,
      { 'aria-label': 'Checkout', ...props },
      h(
        StepperList,
        null,
        steps.map((value) =>
          h(
            StepperItem,
            { key: value, value },
            trigger,
            h(StepperTitle, null, value),
            h(StepperDescription, null, `About ${value}`),
            h(StepperSeparator),
          ),
        ),
      ),
      steps.map((value) => h(StepperPanel, { key: value, value }, `The ${value} form`)),
      h(StepperPrevious),
      h(StepperNext),
    ),
  );

/** The opening tags of a slot, in order. */
const tags = (html, slot) => [...html.matchAll(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`, 'g'))];

test('the server draws the current step, those done before it and its panel alone', () => {
  const html = stepper({ defaultValue: 'delivery' });
  const [address, delivery, payment] = tags(html, 'stepper-item').map(([tag]) => tag);

  assert.match(address, /data-complete/);
  assert.match(delivery, /data-current/);
  assert.match(payment, /data-upcoming/);
  assert.match(tags(html, 'stepper-trigger')[1][0], /aria-current="step"/);
  assert.match(html, /The delivery form/);
  assert.doesNotMatch(html, /The address form/);
});

test('a trigger draws its mark, a number and a check, and an icon of one’s own replaces both', () => {
  const html = stepper({});

  assert.equal(tags(html, 'stepper-indicator-number').length, steps.length);
  assert.equal(tags(html, 'stepper-indicator-icon').length, steps.length);

  const own = stepper({}, h(StepperTrigger, null, h(StepperIndicator, null, h('b', null, 'x'))));

  assert.match(own, /<b>x<\/b>/);
  assert.doesNotMatch(own, /stepper-indicator-(number|icon)/);
});

test('Back and Next say so by default and carry no look', () => {
  const html = stepper({});

  assert.match(html, /data-slot="stepper-previous"[^>]*>Back</);
  assert.match(html, /data-slot="stepper-next"[^>]*>Next</);
  assert.match(tags(html, 'stepper-previous')[0][0], /data-disabled/);
  assert.doesNotMatch(html, / data-(variant|tone|size)=| class=/);
});

test('a panel can take the focus and is no tab stop, unless told otherwise', () => {
  assert.match(tags(stepper({}), 'stepper-panel')[0][0], /tabindex="-1"/);

  const own = renderToStaticMarkup(
    h(Stepper, { defaultValue: 'a' }, h(StepperPanel, { value: 'a', tabIndex: 0 })),
  );

  assert.match(tags(own, 'stepper-panel')[0][0], /tabindex="0"/);
});

test('an explicit undefined is as a prop left out', () => {
  const html = stepper({ value: undefined, orientation: undefined, className: undefined });

  assert.match(tags(html, 'stepper')[0][0], /data-orientation="horizontal"/);
});
