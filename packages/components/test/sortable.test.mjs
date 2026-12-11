import assert from 'node:assert/strict';
import { test } from 'node:test';

import { sortable } from '../dist/components/sortable/sortable.primitive.js';

test('an item moves by code to a place in a group, with why; nowhere it can not go', () => {
  const changes = [];
  // What a controller and an agent call: a controller reaches it once it is in a page.
  const lists = sortable({
    defaultValue: { day1: ['greet', 'script'], day2: ['crm'] },
    onValueChange: (value, details) => changes.push([value, details.reason]),
  });

  try {
    assert.equal(lists.api.move('script', 'day2', 0), true);
    assert.deepEqual(changes, [[{ day1: ['greet'], day2: ['script', 'crm'] }, 'imperative']]);
    assert.equal(lists.api.move('nothing', 'day1', 0), false);
  } finally {
    lists.destroy();
  }
});
