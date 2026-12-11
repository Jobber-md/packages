import assert from 'node:assert/strict';
import { test } from 'node:test';

import { copyButton } from '../dist/components/copy-button/copy-button.primitive.js';
import { sidebarNav } from '../dist/components/sidebar/sidebar.primitive.js';
import { tour } from '../dist/components/tour/tour.primitive.js';

test('the menu opens and closes a section by its value, each change with why', () => {
  const changes = [];
  const nav = sidebarNav({
    onExpandedChange: (expanded, details) => changes.push([expanded, details.reason]),
  });

  try {
    nav.part('item', { value: 'tests', branch: true });
    nav.part('item', { value: 'home' });

    assert.deepEqual(nav.api.branches(), [{ value: 'tests', label: 'tests' }]);
    assert.equal(nav.api.expand('tests'), true);
    assert.equal(nav.api.expand('tests'), false);
    assert.equal(nav.api.collapse('tests'), true);
    assert.deepEqual(changes, [
      [['tests'], 'trigger-press'],
      [[], 'trigger-press'],
    ]);
  } finally {
    nav.destroy();
  }
});

test('a section that has no sub-items is refused with the ones that have', () => {
  const nav = sidebarNav({});

  try {
    nav.part('item', { value: 'tests', branch: true });
    assert.throws(
      () => nav.api.expand('home'),
      /No section "home" with sub-items\. Its sections: tests\./,
    );
  } finally {
    nav.destroy();
  }
});

test('an agent steps through a tour as its buttons do', () => {
  const steps = [];
  const outcomes = [];
  const instance = tour({
    open: true,
    step: 1,
    count: 3,
    onStepChange: (step) => steps.push(step),
    onClose: (outcome) => outcomes.push(outcome),
  });

  try {
    instance.api.next();
    instance.api.back();
    instance.api.dismiss();
    assert.deepEqual(steps, [2, 0]);
    assert.deepEqual(outcomes, ['dismissed']);
  } finally {
    instance.destroy();
  }
});

// The actions each primitive's `agent` key lists: ui-sdk warns only in development of a name
// the api lacks, so the lists are checked here.
const actions = [
  [tour, ['next', 'back', 'dismiss']],
  [copyButton, ['copy']],
  [sidebarNav, ['expand', 'collapse']],
];

test('the agent keys name methods the primitives have', () => {
  for (const [primitive, names] of actions) {
    const instance = primitive({});

    try {
      for (const name of names) {
        assert.equal(typeof instance.api[name], 'function', name);
      }
    } finally {
      instance.destroy();
    }
  }
});
