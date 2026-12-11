import assert from 'node:assert/strict';
import { test } from 'node:test';

import { diagram } from '../dist/components/diagram/diagram.primitive.js';

// No frames in Node: a timer stands in for them, as a page's would come.
globalThis.requestAnimationFrame ??= (callback) =>
  setTimeout(() => callback(performance.now()), 16);
globalThis.cancelAnimationFrame ??= (frame) => clearTimeout(frame);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('with glide, positions handed in glide there; the same places handed in again leave the glide alone', async () => {
  const options = { glide: true, onPositionsChange: () => {} };
  const graph = diagram({ ...options, positions: { start: { x: 0, y: 0 } } });

  try {
    graph.setOptions({ ...options, positions: { start: { x: 300, y: 0 } } });
    assert.deepEqual(graph.get().glide?.from, { start: { x: 0, y: 0 } });

    // An app that renders again hands in a new object with the same places, as React does.
    graph.setOptions({ ...options, positions: { start: { x: 300, y: 0 } } });
    assert.deepEqual(graph.get().glide?.from, { start: { x: 0, y: 0 } });

    await wait(120);
    const midway = graph.get().glide;
    assert.ok(midway && midway.t > 0 && midway.t < 1, 'the glide is under way');

    await wait(300);
    assert.equal(graph.get().glide, null);
  } finally {
    graph.destroy();
  }
});

test('with glide, a node handed a new place mid-glide glides there; one still on its way goes on from where it is drawn', async () => {
  const options = { glide: true, onPositionsChange: () => {} };
  const graph = diagram({
    ...options,
    positions: { start: { x: 0, y: 0 }, end: { x: 0, y: 100 } },
  });

  try {
    graph.setOptions({ ...options, positions: { start: { x: 300, y: 0 }, end: { x: 0, y: 100 } } });
    await wait(120);

    graph.setOptions({ ...options, positions: { start: { x: 300, y: 0 }, end: { x: 0, y: 400 } } });
    const { from } = graph.get().glide ?? {};

    assert.deepEqual(from?.end, { x: 0, y: 100 });
    // Part of the way to 300 already: neither back at 0 nor jumped to its place.
    assert.ok(
      from?.start && from.start.x > 0 && from.start.x < 300,
      `start goes on from ${from?.start?.x}`,
    );
  } finally {
    graph.destroy();
  }
});
