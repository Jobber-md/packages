import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

import { followSteps } from '../dist/components/stepper/stepper-focus.js';

/*
 * The rules of the focus on a DOM of a few lines: what `followSteps` and ui-sdk's `keepFocus` ask of
 * one. How a browser drops the focus itself is checked in the playground.
 */

let page;
let changed;

class FakeElement extends EventTarget {
  ownerDocument = page;
  isConnected = true;
  hidden = false;
  panel = null;

  constructor(panel = null) {
    super();
    this.panel = panel;
  }

  contains(other) {
    return other === this || other?.panel === this;
  }

  closest(selector) {
    if (selector === '[hidden]') {
      return this.hidden ? this : this.panel?.hidden ? this.panel : null;
    }

    return selector === '[data-slot="stepper"]' ? this.root : null;
  }

  matches() {
    return false;
  }

  focus() {
    page.activeElement = this;
    this.root?.say('focusin', this);
  }

  blur() {
    page.activeElement = page.body;
    this.root?.say('focusout', this);
  }
}

/** A stepper with a panel a step, the first one open, and a field in each. */
function stepper({ keepMounted = false } = {}) {
  const root = new FakeElement();
  const listeners = {};

  root.addEventListener = (type, listener) => {
    listeners[type] = listener;
  };
  root.removeEventListener = (type) => {
    delete listeners[type];
  };
  root.say = (type, target) => listeners[type]?.({ target });

  const panels = [new FakeElement(), new FakeElement()];
  const fields = panels.map((panel) => new FakeElement(panel));
  const button = new FakeElement();

  [...panels, ...fields, button].forEach((element) => {
    element.root = root;
  });

  const open = (step) => {
    panels.forEach((panel, index) => {
      panel.hidden = keepMounted && index !== step;
      panel.isConnected = keepMounted || index === step;
      fields[index].isConnected = panel.isConnected;
    });

    // A browser forgets an element that left at once, and a hidden one only as it draws the page.
    if (!page.activeElement.isConnected) {
      page.activeElement = page.body;
    }

    changed?.();
  };

  root.querySelectorAll = () => panels.filter((panel) => panel.isConnected && !panel.hidden);
  open(0);

  return { root, panels, fields, button, open };
}

const settled = () => new Promise((resolve) => setTimeout(resolve, 20));

const globals = ['document', 'Element', 'HTMLElement', 'MutationObserver'];
const before = globals.map((name) => [name, globalThis[name]]);

beforeEach(() => {
  page = { body: null };
  page.body = new FakeElement();
  page.activeElement = page.body;
  page.documentElement = new FakeElement();
  changed = undefined;

  Object.assign(globalThis, {
    document: page,
    Element: FakeElement,
    HTMLElement: FakeElement,
    MutationObserver: class {
      constructor(callback) {
        changed = callback;
      }

      observe() {}

      disconnect() {
        changed = undefined;
      }
    },
  });
});

afterEach(() => {
  before.forEach(([name, value]) => {
    globalThis[name] = value;
  });
});

for (const keepMounted of [false, true]) {
  const kind = keepMounted ? 'kept hidden' : 'gone';

  test(`the new panel takes the focus of a field ${kind} with its step`, async () => {
    const { root, panels, fields, open } = stepper({ keepMounted });

    followSteps(root);
    fields[0].focus();
    open(1);
    await settled();

    assert.equal(page.activeElement, panels[1]);
  });
}

test('a button that leaves as the last step opens gives its focus to the panel', async () => {
  const { root, panels, button, open } = stepper();

  followSteps(root);
  button.focus();
  button.isConnected = false;
  open(1);
  await settled();

  assert.equal(page.activeElement, panels[1]);
});

test('focus that has its place stays: a button still there, a field that took it', async () => {
  const { root, fields, button, open } = stepper();

  followSteps(root);
  button.focus();
  open(1);
  await settled();
  assert.equal(page.activeElement, button);

  open(0);
  fields[0].focus();
  open(1);
  fields[1].focus();
  await settled();
  assert.equal(page.activeElement, fields[1]);
});

test('no focus is taken when the stepper had none', async () => {
  const { root, fields, open } = stepper();

  followSteps(root);
  open(1);
  await settled();
  assert.equal(page.activeElement, page.body);

  // Taken away by the person, a press on the page, before the step changes.
  fields[1].focus();
  fields[1].blur();
  await settled();
  open(0);
  await settled();
  assert.equal(page.activeElement, page.body);
});

test('what goes while its step stays open is not the stepper’s', async () => {
  const { root, button } = stepper();

  followSteps(root);
  button.focus();
  button.isConnected = false;
  page.activeElement = page.body;
  changed();
  await settled();

  assert.equal(page.activeElement, page.body);
});
