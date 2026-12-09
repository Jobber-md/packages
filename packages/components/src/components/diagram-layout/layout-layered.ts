import type { LayoutPoint } from './layout-tree.js';

/** A node of a graph: its key and its measured size. */
export interface LayeredLayoutNode {
  key: string;
  width: number;
  height: number;
}

/** An edge of a graph, from one node to another by their keys. */
export interface LayeredLayoutEdge {
  from: string;
  to: string;
}

/** Which way the edges run: from left to right, or from top to bottom. */
export type LayeredDirection = 'right' | 'down';

export interface LayeredLayoutOptions {
  /** `right` by default. */
  direction?: LayeredDirection | undefined;
  /** Between two nodes of one layer; 32 by default. */
  nodesep?: number | undefined;
  /** Between two layers; 96 by default. */
  ranksep?: number | undefined;
  /** Around the whole; 24 by default. */
  margin?: number | undefined;
  /**
   * Where a node is held, from its top (from its left, `down`): linked nodes line up by it, not
   * by their middles, so a card's entry port meets the wire straight however tall the card.
   * Its middle by default.
   */
  anchor?: number | ((node: LayeredLayoutNode) => number) | undefined;
}

/** Where a graph's nodes go, and the size of the whole, its margin included. */
export interface LayeredLayout {
  /** Each node's top left corner, by its key. */
  positions: Record<string, LayoutPoint>;
  width: number;
  height: number;
}

/* A node in a layer: one of the graph's, or a point a long edge passes through. */
interface Slot {
  key: string;
  node: LayeredLayoutNode | null;
  layer: number;
  /** Its extent along the layer before its anchor and after it. */
  before: number;
  after: number;
  /** Its place along the layer: its anchor's. */
  at: number;
}

/* How many times the order of the layers is swept, down and up. */
const SWEEPS = 12;

/*
 * The edges with every cycle broken: a depth-first walk from the nodes nothing enters, in the
 * order they're given, turns each edge back to a node still on the walk around. Loops go.
 */
function acyclic(keys: string[], edges: LayeredLayoutEdge[]): [string, string][] {
  const out = new Map<string, string[]>(keys.map((key) => [key, []]));
  const entered = new Set<string>();

  for (const { from, to } of edges) {
    if (from !== to) {
      out.get(from)?.push(to);
      entered.add(to);
    }
  }

  const state = new Map<string, 'open' | 'done'>();
  const result: [string, string][] = [];

  const walk = (key: string) => {
    state.set(key, 'open');

    for (const to of out.get(key) ?? []) {
      const seen = state.get(to);

      if (seen === 'open') {
        result.push([to, key]);
      } else {
        result.push([key, to]);

        if (seen === undefined) {
          walk(to);
        }
      }
    }

    state.set(key, 'done');
  };

  for (const key of [...keys.filter((source) => !entered.has(source)), ...keys]) {
    if (!state.has(key)) {
      walk(key);
    }
  }

  return result;
}

/* Each node's layer: the longest way to it, then a source pulled up to just before its first successor. */
function layersOf(keys: string[], edges: [string, string][]): Map<string, number> {
  const ins = new Map<string, string[]>(keys.map((key) => [key, []]));
  const outs = new Map<string, string[]>(keys.map((key) => [key, []]));

  for (const [from, to] of edges) {
    ins.get(to)?.push(from);
    outs.get(from)?.push(to);
  }

  const layer = new Map<string, number>();

  const place = (key: string): number => {
    const known = layer.get(key);

    if (known !== undefined) {
      return known;
    }

    const value = Math.max(-1, ...(ins.get(key) ?? []).map(place)) + 1;
    layer.set(key, value);
    return value;
  };

  keys.forEach(place);

  // A node nothing enters sits right before the nearest node it leads to, not in the first layer.
  for (const key of keys) {
    const next = (outs.get(key) ?? []).map((to) => layer.get(to) ?? 0);

    if ((ins.get(key) ?? []).length === 0 && next.length > 0) {
      layer.set(key, Math.min(...next) - 1);
    }
  }

  const lowest = Math.min(...layer.values());

  for (const [key, value] of layer) {
    layer.set(key, value - lowest);
  }

  return layer;
}

/* How many pairs of edges between two layers cross, the layers in their order. */
function crossings(upper: Slot[], lower: Slot[], links: Map<string, string[]>): number {
  const index = new Map(lower.map((slot, i) => [slot.key, i]));
  const ends = upper.flatMap((slot) =>
    (links.get(slot.key) ?? [])
      .map((to) => index.get(to))
      .filter((i): i is number => i !== undefined)
      .toSorted((a, b) => a - b),
  );
  let count = 0;

  for (let i = 0; i < ends.length; i += 1) {
    for (let j = i + 1; j < ends.length; j += 1) {
      if ((ends[j] ?? 0) < (ends[i] ?? 0)) {
        count += 1;
      }
    }
  }

  return count;
}

/*
 * The places along a layer nearest to where each slot wants to be, in their order and no
 * closer than their extents and `gap` allow: least squares under order, by pooling the slots
 * that push against each other (pool adjacent violators).
 */
function settle(slots: Slot[], wanted: number[], gap: number) {
  // Each slot's offset from the first, packed tight: the slots then want `wanted - offset`.
  const offsets: number[] = [];
  let offset = 0;

  slots.forEach((slot, i) => {
    if (i > 0) {
      const before = slots[i - 1] as Slot;
      offset += before.after + gap + slot.before;
    }

    offsets.push(offset);
  });

  const blocks: { sum: number; count: number }[] = [];

  wanted.forEach((value, i) => {
    blocks.push({ sum: value - (offsets[i] ?? 0), count: 1 });

    for (;;) {
      const last = blocks.at(-1);
      const before = blocks.at(-2);

      if (!last || !before || before.sum / before.count <= last.sum / last.count) {
        break;
      }

      blocks.pop();
      before.sum += last.sum;
      before.count += last.count;
    }
  });

  let i = 0;

  for (const block of blocks) {
    for (let k = 0; k < block.count; k += 1, i += 1) {
      const slot = slots[i];

      if (slot) {
        slot.at = block.sum / block.count + (offsets[i] ?? 0);
      }
    }
  }
}

/**
 * Places the nodes of a directed graph in layers, as a flow of steps is drawn (Sugiyama's
 * method): the edges that close a cycle turned back, each node a layer after the nodes that
 * lead to it, the order in each layer swept by the mean place of its neighbours to cross fewer
 * edges, and each node moved as near to its neighbours as the layer lets it. Linked nodes line
 * up by their `anchor`. The same graph always gives the same places.
 *
 * ```ts
 * const { positions } = layoutLayered(
 *   steps.map((step) => ({ key: step.id, ...sizes[step.id] })),
 *   links.map((link) => ({ from: link.source, to: link.target })),
 *   { direction: 'right', anchor: 25 },
 * );
 * ```
 */
export function layoutLayered(
  nodes: readonly LayeredLayoutNode[],
  edges: readonly LayeredLayoutEdge[],
  options: LayeredLayoutOptions = {},
): LayeredLayout {
  const right = (options.direction ?? 'right') === 'right';
  const nodesep = options.nodesep ?? 32;
  const ranksep = options.ranksep ?? 96;
  const margin = options.margin ?? 24;

  if (nodes.length === 0) {
    return { positions: {}, width: margin * 2, height: margin * 2 };
  }

  // Along a layer and across layers: height and width going right, the other way going down.
  const along = (node: LayeredLayoutNode) => (right ? node.height : node.width);
  const across = (node: LayeredLayoutNode) => (right ? node.width : node.height);

  const anchorOf = (node: LayeredLayoutNode) => {
    const anchor = typeof options.anchor === 'function' ? options.anchor(node) : options.anchor;
    return anchor ?? along(node) / 2;
  };

  const byKey = new Map(nodes.map((node) => [node.key, node]));
  const keys = nodes.map((node) => node.key);
  const known = edges.filter((edge) => byKey.has(edge.from) && byKey.has(edge.to));
  const forward = acyclic(keys, known);
  const layer = layersOf(keys, forward);

  // The slots of each layer, a long edge through a point in every layer it crosses.
  const layers: Slot[][] = [];
  const links = new Map<string, string[]>();
  const backs = new Map<string, string[]>();

  const add = (slot: Slot) => {
    (layers[slot.layer] ??= []).push(slot);
    links.set(slot.key, []);
    backs.set(slot.key, []);
  };

  const link = (from: string, to: string) => {
    links.get(from)?.push(to);
    backs.get(to)?.push(from);
  };

  for (const node of nodes) {
    const anchor = anchorOf(node);
    add({
      key: node.key,
      node,
      layer: layer.get(node.key) ?? 0,
      before: anchor,
      after: along(node) - anchor,
      at: 0,
    });
  }

  forward.forEach(([from, to], index) => {
    const start = layer.get(from) ?? 0;
    const end = layer.get(to) ?? 0;
    let previous = from;

    for (let at = start + 1; at < end; at += 1) {
      const key = `\u0000${index}:${at}`;
      add({ key, node: null, layer: at, before: 0, after: 0, at: 0 });
      link(previous, key);
      previous = key;
    }

    link(previous, to);
  });

  for (let i = 0; i < layers.length; i += 1) {
    layers[i] ??= [];
  }

  // The order: as given at first, then swept by the mean index of each slot's neighbours.
  const total = () =>
    layers.reduce(
      (sum, slots, i) => sum + (i > 0 ? crossings(layers[i - 1] ?? [], slots, links) : 0),
      0,
    );

  const indexOf = new Map<string, number>();
  const reindex = () =>
    layers.forEach((slots) => slots.forEach((slot, i) => indexOf.set(slot.key, i)));
  reindex();

  let best = layers.map((slots) => [...slots]);
  let fewest = total();

  for (let sweep = 0; sweep < SWEEPS && fewest > 0; sweep += 1) {
    const downward = sweep % 2 === 0;
    const order = downward ? [...layers.keys()] : [...layers.keys()].toReversed();

    for (const i of order) {
      const slots = layers[i] ?? [];
      const neighbours = downward ? backs : links;
      const mean = (slot: Slot) => {
        const around = (neighbours.get(slot.key) ?? []).map((key) => indexOf.get(key) ?? 0);
        // A slot with no neighbour that way keeps its place.
        return around.length > 0
          ? around.reduce((sum, value) => sum + value, 0) / around.length
          : (indexOf.get(slot.key) ?? 0);
      };

      const sorted = slots
        .map((slot, index) => ({ slot, index, mean: mean(slot) }))
        .toSorted((a, b) => a.mean - b.mean || a.index - b.index)
        .map((entry) => entry.slot);

      layers[i] = sorted;
      sorted.forEach((slot, index) => indexOf.set(slot.key, index));
    }

    const count = total();

    if (count < fewest) {
      fewest = count;
      best = layers.map((slots) => [...slots]);
    }
  }

  best.forEach((slots, i) => (layers[i] = slots));
  reindex();

  // The places along each layer: packed, then each slot drawn to its neighbours, down and up.
  for (const slots of layers) {
    settle(
      slots,
      slots.map(() => 0),
      nodesep,
    );
  }

  const place = new Map<string, Slot>(layers.flat().map((slot) => [slot.key, slot]));

  for (let pass = 0; pass < SWEEPS; pass += 1) {
    const downward = pass % 2 === 0;
    const order = downward ? [...layers.keys()].slice(1) : [...layers.keys()].toReversed().slice(1);

    for (const i of order) {
      const slots = layers[i] ?? [];
      const neighbours = downward ? backs : links;
      const wanted = slots.map((slot) => {
        const around = (neighbours.get(slot.key) ?? []).map((key) => place.get(key)?.at ?? 0);
        return around.length > 0
          ? around.reduce((sum, value) => sum + value, 0) / around.length
          : slot.at;
      });

      settle(slots, wanted, nodesep);
    }
  }

  // Across: each layer as deep as its deepest node, a node in the middle of its layer's depth.
  const depths = layers.map((slots) =>
    Math.max(0, ...slots.map((slot) => (slot.node ? across(slot.node) : 0))),
  );
  const starts = depths.map((_, i) =>
    depths.slice(0, i).reduce((sum, depth) => sum + depth + ranksep, 0),
  );

  const real = layers.flat().filter((slot) => slot.node);
  const low = Math.min(...real.map((slot) => slot.at - slot.before));
  const high = Math.max(...real.map((slot) => slot.at + slot.after));
  const positions: Record<string, LayoutPoint> = {};

  for (const slot of real) {
    const node = slot.node as LayeredLayoutNode;
    const a = margin + slot.at - slot.before - low;
    const b = margin + (starts[slot.layer] ?? 0) + ((depths[slot.layer] ?? 0) - across(node)) / 2;

    positions[node.key] = right ? { x: round(b), y: round(a) } : { x: round(a), y: round(b) };
  }

  const length = depths.reduce((sum, depth) => sum + depth, 0) + ranksep * (depths.length - 1);
  const breadth = high - low;

  return {
    positions,
    width: margin * 2 + (right ? length : breadth),
    height: margin * 2 + (right ? breadth : length),
  };
}

/* To a hundredth: the sums leave tails like 0.30000000000000004. */
const round = (value: number) => Math.round(value * 100) / 100;
