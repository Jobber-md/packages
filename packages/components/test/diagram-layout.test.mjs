import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { layoutLayered, layoutTree } from '../dist/components/diagram-layout/index.js';

const WIDTH = 200;
const GAP = 24;

/*
 * d3's tidy tree of the trees below: each node's middle along its row, measured from the root's,
 * in the order the tree lists its nodes. Recorded from d3-hierarchy 3.1.3,
 * `tree().nodeSize([WIDTH + GAP, 1]).separation(…)` over `stratify()` of the same nodes, so the
 * test keeps d3 as its reference without depending on it. A tree added here needs its row too.
 */
const d3 = JSON.parse(readFileSync(new URL('./diagram-layout.d3.json', import.meta.url), 'utf8'));

/* Ours, as middles along the row, measured from the root's, as d3's are compared. */
function assertSameAsD3(nodes, theirs, options = {}) {
  const { positions } = layoutTree(nodes, { nodeSize: [WIDTH, 80], gap: GAP, ...options });
  const root = nodes.find((node) => node.parent === null).key;
  const ours = (key) => positions[key].x + WIDTH / 2;

  assert.equal(theirs.length, nodes.length);

  nodes.forEach((node, index) => {
    const expected = theirs[index];
    const actual = ours(node.key) - ours(root);
    assert.ok(Math.abs(expected - actual) < 1e-6, `${node.key}: d3 ${expected}, ours ${actual}`);
  });
}

/* A seeded random, so a failing tree can be found again. */
function random(seed) {
  let state = seed;

  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

function randomTree(seed, size) {
  const next = random(seed);
  const nodes = [{ key: 'n0', parent: null }];

  for (let i = 1; i < size; i += 1) {
    // Deeper trees more often than flat ones: a parent among the last few nodes, now and then any.
    const pick =
      next() < 0.6 ? Math.max(0, i - 1 - Math.floor(next() * 4)) : Math.floor(next() * i);
    nodes.push({ key: `n${i}`, parent: `n${pick}` });
  }

  return nodes;
}

const chain = (parent, keys) => keys.map((key) => ({ key, parent }));

test('a tidy tree places every node where d3 tree().nodeSize().separation() does', () => {
  const trees = [
    [{ key: 'a', parent: null }],
    [{ key: 'a', parent: null }, ...chain('a', ['b', 'c', 'd'])],
    [
      { key: 'ceo', parent: null },
      ...chain('ceo', ['design', 'engineering', 'sales']),
      ...chain('design', ['brand', 'research']),
      ...chain('engineering', ['web', 'mobile', 'data', 'quality', 'platform']),
      ...chain('sales', ['north']),
      ...chain('north', ['east', 'west', 'far']),
      ...chain('web', ['one']),
    ],
    // A lopsided one: a deep branch on the left, a wide one on the right.
    [
      { key: 'r', parent: null },
      ...chain('r', ['l', 'm', 'w']),
      ...chain('l', ['l1']),
      ...chain('l1', ['l2']),
      ...chain('l2', ['l3', 'l4']),
      ...chain('w', ['w1', 'w2', 'w3', 'w4', 'w5', 'w6']),
      ...chain('w3', ['x1', 'x2', 'x3']),
    ],
  ];

  trees.forEach((nodes, index) => {
    assertSameAsD3(nodes, d3.trees[index]);
  });

  for (let seed = 1; seed <= 40; seed += 1) {
    assertSameAsD3(randomTree(seed, 5 + (seed % 7) * 9), d3.random[seed - 1]);
  }
});

const byName = (a, b) => a.localeCompare(b);

/* d3's own default, cousins two apart. */
const wide = (a, b) => (a.parent === b.parent ? 1 : 2);

test('separation is the app’s, as d3’s is', () => {
  assertSameAsD3(randomTree(7, 40), d3.wide, { separation: wide });
});

test('rows are as deep as their deepest node, with the row gap between', () => {
  const { positions, height } = layoutTree(
    [
      { key: 'a', parent: null, height: 60 },
      { key: 'b', parent: 'a', height: 120 },
      { key: 'c', parent: 'a', height: 40 },
      { key: 'd', parent: 'c', height: 50 },
    ],
    { nodeSize: [WIDTH, 80], rowGap: 50 },
  );

  assert.equal(positions.a.y, 0);
  assert.equal(positions.b.y, 110);
  assert.equal(positions.c.y, 110);
  assert.equal(positions.d.y, 280);
  assert.equal(height, 330);
});

test('three leaves of one parent go in a column under it, as one place in its row', () => {
  const leaves = ['t1', 't2', 't3', 't4'];
  const { positions, stacks } = layoutTree(
    [
      { key: 'root', parent: null, height: 80 },
      { key: 'dept', parent: 'root', height: 80 },
      ...leaves.map((key) => ({ key, parent: 'root', height: 40, small: true })),
    ],
    { nodeSize: [WIDTH, 80], rowGap: 56, stack: { when: (node) => node.small, limit: 3, gap: 8 } },
  );

  // One column: the same x, each under the one before; the fourth not shown.
  assert.deepEqual(
    ['t1', 't2', 't3'].map((key) => positions[key]),
    [
      { x: positions.t1.x, y: 136 },
      { x: positions.t1.x, y: 184 },
      { x: positions.t1.x, y: 232 },
    ],
  );
  assert.equal(positions.t4, undefined);
  assert.equal(stacks.length, 1);
  assert.deepEqual(
    { parent: stacks[0].parent, keys: stacks[0].keys, total: stacks[0].total },
    { parent: 'root', keys: ['t1', 't2', 't3'], total: 4 },
  );

  // Beside the department, as two siblings: one node and its gap apart.
  assert.equal(positions.t1.x - positions.dept.x, WIDTH + GAP);
});

test('two leaves stay side by side; a stack starts from three, or from `from`', () => {
  const nodes = [
    { key: 'root', parent: null },
    ...chain('root', ['a', 'b']).map((node) => ({ ...node, small: true })),
  ];

  const two = layoutTree(nodes, { stack: { when: (node) => node.small } });
  assert.notEqual(two.positions.a.x, two.positions.b.x);
  assert.equal(two.stacks.length, 0);

  const from = layoutTree(nodes, { stack: { when: (node) => node.small, from: 2 } });
  assert.equal(from.positions.a.x, from.positions.b.x);
});

test('a stack longer than its row keeps its column free in the rows after', () => {
  const leaves = Array.from({ length: 8 }, (_, i) => ({
    key: `leaf${i}`,
    parent: 'left',
    height: 60,
    small: true,
  }));
  const nodes = [
    { key: 'root', parent: null, height: 80 },
    ...chain('root', ['left', 'right']).map((node) => ({ ...node, height: 80 })),
    ...leaves,
    // The right branch goes three rows deep, its nodes next to the left's column.
    { key: 'r1', parent: 'right', height: 80 },
    { key: 'r2', parent: 'r1', height: 80 },
    { key: 'r3', parent: 'r2', height: 80 },
    { key: 'r3b', parent: 'r2', height: 80 },
  ];

  const { positions, stacks } = layoutTree(nodes, {
    nodeSize: [WIDTH, 80],
    stack: { when: (node) => node.small },
  });

  const column = stacks[0];
  const overlaps = Object.entries(positions).filter(([key, at]) => {
    if (key.startsWith('leaf')) {
      return false;
    }

    const across = at.x < column.x + column.width && at.x + WIDTH > column.x;
    const along = at.y < column.y + column.height && at.y + 80 > column.y;
    return across && along;
  });

  assert.deepEqual(overlaps, []);
});

test('growing right, rows become columns and the tree runs down the page', () => {
  const nodes = [
    { key: 'a', parent: null, width: 120, height: 40 },
    ...chain('a', ['b', 'c']).map((node) => ({ ...node, width: 160, height: 40 })),
  ];
  const { positions, width, height } = layoutTree(nodes, {
    direction: 'right',
    nodeSize: [120, 40],
    rowGap: 40,
  });

  assert.equal(positions.a.x, 0);
  assert.equal(positions.b.x, 160);
  assert.equal(positions.c.x, 160);
  assert.ok(positions.b.y < positions.c.y);
  assert.equal(positions.a.y, (positions.b.y + positions.c.y) / 2);
  assert.equal(width, 320);
  assert.equal(height, positions.c.y + 40);
});

test('a tree starts at 0, 0, and nothing gives an empty layout', () => {
  const { positions } = layoutTree(randomTree(3, 30), { nodeSize: [WIDTH, 80] });
  const all = Object.values(positions);

  assert.equal(Math.min(...all.map((at) => at.x)), 0);
  assert.equal(Math.min(...all.map((at) => at.y)), 0);
  assert.deepEqual(layoutTree([]), { positions: {}, stacks: [], width: 0, height: 0 });
});

test('several roots stand side by side, as siblings', () => {
  const { positions } = layoutTree(
    [
      { key: 'a', parent: null },
      { key: 'b', parent: null },
      { key: 'c', parent: 'b' },
    ],
    { nodeSize: [WIDTH, 80], gap: GAP },
  );

  assert.equal(positions.a.y, positions.b.y);
  assert.equal(positions.b.x - positions.a.x, WIDTH + GAP);
  assert.equal(positions.c.x, positions.b.x);
});

/* ——— layoutLayered ——— */

const card = (key, height = 60) => ({ key, width: 240, height });

const overlapping = (nodes, positions) => {
  const boxes = nodes.map((node) => ({ ...node, ...positions[node.key] }));
  const found = [];

  for (const [i, a] of boxes.entries()) {
    for (const b of boxes.slice(i + 1)) {
      if (
        a.x < b.x + b.width &&
        b.x < a.x + a.width &&
        a.y < b.y + b.height &&
        b.y < a.y + a.height
      ) {
        found.push(`${a.key}/${b.key}`);
      }
    }
  }

  return found;
};

test('nothing gives an empty layout, one node sits at the margin', () => {
  assert.deepEqual(layoutLayered([], []), { positions: {}, width: 48, height: 48 });

  const one = layoutLayered([card('a')], [], { margin: 10 });
  assert.deepEqual(one.positions, { a: { x: 10, y: 10 } });
  assert.equal(one.width, 260);
  assert.equal(one.height, 80);
});

test('edges run left to right, a layer after the nodes that lead to it', () => {
  const nodes = ['start', 'check', 'pack', 'notify', 'ship'].map((key) => card(key));
  const edges = [
    { from: 'start', to: 'check' },
    { from: 'check', to: 'pack' },
    { from: 'check', to: 'notify' },
    { from: 'pack', to: 'ship' },
    { from: 'notify', to: 'ship' },
  ];
  const { positions } = layoutLayered(nodes, edges, { ranksep: 96 });

  for (const { from, to } of edges) {
    assert.ok(positions[from].x + 240 + 96 <= positions[to].x, `${from} before ${to}`);
  }

  assert.deepEqual(overlapping(nodes, positions), []);
});

test('a graph with cycles is laid out, each cycle broken once', () => {
  const nodes = ['menu', 'ask', 'answer', 'goodbye', 'self'].map((key) => card(key));
  const edges = [
    { from: 'menu', to: 'ask' },
    { from: 'ask', to: 'answer' },
    // Back to the menu, and a loop.
    { from: 'answer', to: 'menu' },
    { from: 'answer', to: 'goodbye' },
    { from: 'self', to: 'self' },
    { from: 'goodbye', to: 'self' },
  ];
  const { positions } = layoutLayered(nodes, edges);

  assert.deepEqual(
    Object.keys(positions).toSorted(byName),
    nodes.map((node) => node.key).toSorted(byName),
  );
  assert.ok(Object.values(positions).every((at) => Number.isFinite(at.x) && Number.isFinite(at.y)));
  assert.ok(positions.menu.x < positions.ask.x && positions.ask.x < positions.answer.x);
  assert.ok(positions.answer.x < positions.goodbye.x);
  assert.deepEqual(overlapping(nodes, positions), []);
});

test('parts that aren’t joined are laid out together without overlapping', () => {
  const nodes = ['a', 'b', 'c', 'x', 'y', 'lone'].map((key) => card(key, 40 + key.length * 10));
  const edges = [
    { from: 'a', to: 'b' },
    { from: 'b', to: 'c' },
    { from: 'x', to: 'y' },
  ];
  const { positions, width, height } = layoutLayered(nodes, edges, { margin: 0 });

  assert.deepEqual(overlapping(nodes, positions), []);

  for (const node of nodes) {
    assert.ok(positions[node.key].x + node.width <= width);
    assert.ok(positions[node.key].y + node.height <= height);
  }
});

test('linked nodes line up by their anchor, however tall', () => {
  const nodes = [card('a', 50), card('b', 140), card('c', 90)];
  const edges = [
    { from: 'a', to: 'b' },
    { from: 'b', to: 'c' },
  ];
  const { positions } = layoutLayered(nodes, edges, { anchor: 25 });

  assert.equal(positions.a.y, positions.b.y);
  assert.equal(positions.b.y, positions.c.y);

  // By their middles without it.
  const middles = layoutLayered(nodes, edges).positions;
  assert.equal(middles.a.y + 25, middles.b.y + 70);
});

test('going down, the layers are rows', () => {
  const nodes = [card('a'), card('b'), card('c')];
  const { positions } = layoutLayered(
    nodes,
    [
      { from: 'a', to: 'b' },
      { from: 'a', to: 'c' },
    ],
    { direction: 'down', ranksep: 50, nodesep: 20 },
  );

  assert.equal(positions.b.y, positions.a.y + 60 + 50);
  assert.equal(positions.b.y, positions.c.y);
  assert.equal(Math.abs(positions.c.x - positions.b.x), 240 + 20);
  assert.equal(positions.a.x, (positions.b.x + positions.c.x) / 2);
});

test('the order in a layer is swept to cross fewer edges', () => {
  // Given crossed: a to the second of the next layer, b to the first.
  const nodes = ['a', 'b', 'p', 'q'].map((key) => card(key));
  const { positions } = layoutLayered(nodes, [
    { from: 'a', to: 'q' },
    { from: 'b', to: 'p' },
  ]);

  assert.equal(Math.sign(positions.a.y - positions.b.y), Math.sign(positions.q.y - positions.p.y));
});

test('the same graph gives the same places, whatever came before', () => {
  const next = random(11);
  const nodes = Array.from({ length: 24 }, (_, i) => card(`s${i}`, 40 + Math.floor(next() * 80)));
  const edges = Array.from({ length: 36 }, () => ({
    from: `s${Math.floor(next() * 24)}`,
    to: `s${Math.floor(next() * 24)}`,
  }));

  const first = layoutLayered(nodes, edges, { anchor: 25 });
  layoutLayered(nodes.toReversed(), edges);
  const again = layoutLayered(nodes, edges, { anchor: 25 });

  assert.deepEqual(again, first);
  assert.deepEqual(overlapping(nodes, first.positions), []);
});

/* Where an edge meets each of its ends along the layer, from the top: its port, else the anchor. */
const wireEnds = (positions, edge, anchor = 25) => [
  positions[edge.from].y + (edge.fromOffset ?? anchor),
  positions[edge.to].y + (edge.toOffset ?? anchor),
];

/* A survey: a card with a row for each answer, the next question after "yes". */
const ROW = { yes: 60, no: 85, later: 110 };
const survey = {
  nodes: [
    card('start', 50),
    card('experience', 130),
    card('automation', 130),
    card('tools', 130),
    card('english', 80),
    card('thanks', 50),
    card('decline', 50),
    card('end', 50),
  ],
  edges: [
    { from: 'start', to: 'experience' },
    { from: 'experience', to: 'automation', fromOffset: ROW.yes },
    { from: 'experience', to: 'decline', fromOffset: ROW.no },
    { from: 'automation', to: 'tools', fromOffset: ROW.yes },
    { from: 'automation', to: 'decline', fromOffset: ROW.no },
    { from: 'tools', to: 'english', fromOffset: ROW.yes },
    { from: 'tools', to: 'decline', fromOffset: ROW.later },
    { from: 'english', to: 'thanks' },
    { from: 'thanks', to: 'end' },
    { from: 'decline', to: 'end' },
  ],
};

test('an edge leaves its node at its port, and the node it leads to lines up with the port', () => {
  const nodes = [card('ask', 140), card('next', 60)];
  const edge = { from: 'ask', to: 'next', fromOffset: 90, toOffset: 20 };
  const { positions } = layoutLayered(nodes, [edge], { anchor: 25 });

  assert.equal(positions.next.y + 20, positions.ask.y + 90);

  // Going down, a port is measured from the node's left.
  const down = layoutLayered(nodes, [edge], { direction: 'down', anchor: 25 }).positions;
  assert.equal(down.next.x + 20, down.ask.x + 90);

  // Without ports, by the anchors.
  const plain = layoutLayered(nodes, [{ from: 'ask', to: 'next' }], { anchor: 25 }).positions;
  assert.equal(plain.next.y, plain.ask.y);
});

test('the nodes a card’s rows lead to keep the order of the rows', () => {
  // Given the other way round: the bottom row's node first.
  const nodes = [card('ask', 140), card('later'), card('yes')];
  const { positions } = layoutLayered(nodes, [
    { from: 'ask', to: 'later', fromOffset: 120 },
    { from: 'ask', to: 'yes', fromOffset: 40 },
  ]);

  assert.ok(positions.yes.y < positions.later.y);
  assert.deepEqual(overlapping(nodes, positions), []);
});

test('an edge turned back to break a cycle keeps its ports at their own ends', () => {
  const nodes = [card('menu', 100), card('ask', 120)];
  const edges = [
    { from: 'menu', to: 'ask', fromOffset: 30 },
    // Back to the menu, from the ask's last row into the menu's top.
    { from: 'ask', to: 'menu', fromOffset: 100, toOffset: 10 },
  ];
  const { positions } = layoutLayered(nodes, edges, { anchor: 25 });

  assert.ok(positions.menu.x < positions.ask.x);
  // The two wires pull the other way: the ask settles between them.
  const [outOfMenu, intoAsk] = wireEnds(positions, edges[0]);
  const [outOfAsk, intoMenu] = wireEnds(positions, edges[1]);
  assert.equal(intoAsk - outOfMenu, -(outOfAsk - intoMenu));
});

test('straighten lines up a chain of steps through their ports, as dagre does', () => {
  const chain = [
    ['start', 'experience'],
    ['experience', 'automation'],
    ['automation', 'tools'],
    ['tools', 'english'],
    ['english', 'thanks'],
    ['thanks', 'end'],
  ];
  const straight = (positions) =>
    chain.filter(([from, to]) => {
      const edge = survey.edges.find((e) => e.from === from && e.to === to);
      const [out, into] = wireEnds(positions, edge);
      return out === into;
    }).length;

  const loose = layoutLayered(survey.nodes, survey.edges, { anchor: 25 }).positions;
  const lined = layoutLayered(survey.nodes, survey.edges, { anchor: 25, straighten: true });

  assert.ok(straight(loose) < chain.length, 'bent without it');
  assert.equal(straight(lined.positions), chain.length);
  assert.deepEqual(overlapping(survey.nodes, lined.positions), []);

  for (const node of survey.nodes) {
    assert.ok(lined.positions[node.key].y >= 24);
    assert.ok(lined.positions[node.key].y + node.height <= lined.height - 24);
  }
});

test('straighten keeps the layers apart, the order and the gaps, on any graph', () => {
  const next = random(5);

  for (let round = 0; round < 40; round += 1) {
    const count = 3 + Math.floor(next() * 22);
    const nodes = Array.from({ length: count }, (_, i) =>
      card(`s${i}`, 40 + Math.floor(next() * 120)),
    );
    const edges = Array.from({ length: count + Math.floor(count / 3) }, (_, i) => ({
      from: `s${Math.floor(next() * Math.max(1, i % count))}`,
      to: `s${(i % count) + (i < count ? 0 : Math.floor(next() * (count - (i % count))))}`,
      ...(next() < 0.3 ? { fromOffset: Math.floor(next() * 40) } : {}),
    }));

    const loose = layoutLayered(nodes, edges, { anchor: 25, nodesep: 32 });
    const lined = layoutLayered(nodes, edges, { anchor: 25, nodesep: 32, straighten: true });

    assert.deepEqual(overlapping(nodes, lined.positions), [], `round ${round}`);

    // The same layers, and in each the same order.
    const order = ({ positions }) =>
      nodes
        .map((node) => node.key)
        .toSorted((a, b) => positions[a].x - positions[b].x || positions[a].y - positions[b].y);
    const columns = ({ positions }) => nodes.map((node) => positions[node.key].x);
    assert.deepEqual(columns(lined), columns(loose), `round ${round}`);
    assert.deepEqual(order(lined), order(loose), `round ${round}`);

    assert.deepEqual(
      layoutLayered(nodes, edges, { anchor: 25, nodesep: 32, straighten: true }),
      lined,
    );
  }
});
