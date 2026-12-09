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
  /**
   * Where the edge leaves `from`, from its top (from its left, `down`), as `anchor` is given: a
   * card with a row for each way out. The nodes it leads to line up with it, not with the
   * anchor, and are put in the order of their rows. `from`'s anchor by default.
   */
  fromOffset?: number | undefined;
  /** Where the edge enters `to`, from its top (from its left, `down`); `to`'s anchor by default. */
  toOffset?: number | undefined;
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
  /**
   * Lines up the nodes linked one to one, each the only way out of the one before and the only
   * way into the next, so a chain of steps runs straight wherever its layers leave room, as
   * dagre's do; a long edge's run between its ends too. Off by default: the nodes stay where
   * their neighbours pull them, and such a line may bend by a few pixels.
   */
  straighten?: boolean | undefined;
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

/*
 * A link between slots of two layers next to each other, as either end sees it: the slot at the
 * other end, how far this end's anchor sits off the other's when the wire runs straight, and
 * where on the other end the wire meets it, 0 to 1, when a port says so.
 */
interface Link {
  key: string;
  shift: number;
  port: number | null;
  /** Where on this end the wire meets it, 0 to 1, when a port says so. */
  here: number | null;
}

/* An edge with every cycle broken: its ends in the order it's laid out, and the edge it was. */
interface Forward {
  from: string;
  to: string;
  edge: LayeredLayoutEdge;
}

/* How many times the order of the layers is swept, down and up. */
const SWEEPS = 12;

/*
 * The edges with every cycle broken: a depth-first walk from the nodes nothing enters, in the
 * order they're given, turns each edge back to a node still on the walk around. Loops go.
 */
function acyclic(keys: string[], edges: LayeredLayoutEdge[]): Forward[] {
  const out = new Map<string, LayeredLayoutEdge[]>(keys.map((key) => [key, []]));
  const entered = new Set<string>();

  for (const edge of edges) {
    if (edge.from !== edge.to) {
      out.get(edge.from)?.push(edge);
      entered.add(edge.to);
    }
  }

  const state = new Map<string, 'open' | 'done'>();
  const result: Forward[] = [];

  const walk = (key: string) => {
    state.set(key, 'open');

    for (const edge of out.get(key) ?? []) {
      const { to } = edge;
      const seen = state.get(to);

      if (seen === 'open') {
        result.push({ from: to, to: key, edge });
      } else {
        result.push({ from: key, to, edge });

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
function layersOf(keys: string[], edges: Forward[]): Map<string, number> {
  const ins = new Map<string, string[]>(keys.map((key) => [key, []]));
  const outs = new Map<string, string[]>(keys.map((key) => [key, []]));

  for (const { from, to } of edges) {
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

/*
 * How many pairs of edges between two layers cross, the layers in their order. A port puts an
 * edge's end within its slot's place, so two edges out of one card's rows cross when they lead
 * the other way round.
 */
function crossings(upper: Slot[], lower: Slot[], links: Map<string, Link[]>): number {
  const index = new Map(lower.map((slot, i) => [slot.key, i]));
  const ends = upper
    .flatMap((slot, i) =>
      (links.get(slot.key) ?? []).flatMap(({ key, port, here }) => {
        const to = index.get(key);

        return to === undefined ? [] : [{ from: i + (here ?? 0) / 2, to: to + (port ?? 0) / 2 }];
      }),
    )
    .toSorted((a, b) => a.from - b.from || a.to - b.to);
  let count = 0;

  for (let i = 0; i < ends.length; i += 1) {
    for (let j = i + 1; j < ends.length; j += 1) {
      if ((ends[j]?.to ?? 0) < (ends[i]?.to ?? 0) && (ends[j]?.from ?? 0) > (ends[i]?.from ?? 0)) {
        count += 1;
      }
    }
  }

  return count;
}

/*
 * The places along a layer nearest to where each slot wants to be, in their order and no
 * closer than their extents and `gap` allow: least squares under order, by pooling the slots
 * that push against each other (pool adjacent violators). A slot's weight says how much its own
 * wish counts in its pool; 1 each by default.
 */
function settle(slots: Slot[], wanted: number[], gap: number, weights?: number[]) {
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

  // A block of slots pushed together: its weighted sum of places, its weight, how many it holds.
  const blocks: { sum: number; weight: number; size: number }[] = [];

  wanted.forEach((value, i) => {
    const weight = weights?.[i] ?? 1;
    blocks.push({ sum: (value - (offsets[i] ?? 0)) * weight, weight, size: 1 });

    for (;;) {
      const last = blocks.at(-1);
      const before = blocks.at(-2);

      if (!last || !before || before.sum / before.weight <= last.sum / last.weight) {
        break;
      }

      blocks.pop();
      before.sum += last.sum;
      before.weight += last.weight;
      before.size += last.size;
    }
  });

  let i = 0;

  for (const block of blocks) {
    for (let k = 0; k < block.size; k += 1, i += 1) {
      const slot = slots[i];

      if (slot) {
        slot.at = block.sum / block.weight + (offsets[i] ?? 0);
      }
    }
  }
}

/* A slot's room along its layer, between its neighbours there and `gap` from each. */
function room(slots: Slot[], i: number, gap: number): [number, number] {
  const slot = slots[i] as Slot;
  const before = slots[i - 1];
  const after = slots[i + 1];

  return [
    before ? before.at + before.after + gap + slot.before : -Infinity,
    after ? after.at - after.before - gap - slot.after : Infinity,
  ];
}

/* How much a held slot outweighs one drawn to its neighbours, in `settle`. */
const HOLD = 1e9;

/* How far a place may stray past its room from the sums' tails and still fit. */
const SLACK = 1e-6;

/*
 * Straight runs, after the slots were drawn to their neighbours: a link is taken into a run when
 * neither of its ends is in another run that way and it crosses no link taken between the same
 * layers, as Brandes and Köpf align their blocks: the links between two nodes first, then those
 * of long edges, the least bent first. Then each run, longest first, moves to the mean of its
 * places as far as the layers leave room, in pieces where they don't: the order in each layer
 * and the gaps stay as they were.
 */
function straighten(
  layers: Slot[][],
  backs: Map<string, Link[]>,
  slotOf: Map<string, Slot>,
  gap: number,
): Map<Slot, number> {
  const indexOf = new Map<string, number>();
  layers.forEach((slots) => slots.forEach((slot, i) => indexOf.set(slot.key, i)));

  const candidates = layers.flatMap((slots) =>
    slots.flatMap((slot) =>
      (backs.get(slot.key) ?? []).map((link) => {
        const from = slotOf.get(link.key) as Slot;

        return {
          from,
          to: slot,
          shift: link.shift,
          bend: Math.abs(slot.at - from.at - link.shift),
        };
      }),
    ),
  );

  const index = (slot: Slot) => indexOf.get(slot.key) ?? 0;
  // A link between two nodes before one into or out of a long edge's run: cards in a line.
  const real = (link: { from: Slot; to: Slot }) => (link.from.node && link.to.node ? 0 : 1);

  candidates.sort(
    (a, b) =>
      real(a) - real(b) ||
      a.bend - b.bend ||
      a.to.layer - b.to.layer ||
      index(a.to) - index(b.to) ||
      index(a.from) - index(b.from),
  );

  const down = new Map<string, { to: Slot; shift: number }>();
  const up = new Set<string>();
  const taken: { from: Slot; to: Slot }[][] = [];

  for (const candidate of candidates) {
    const { from, to } = candidate;
    const between = (taken[to.layer] ??= []);
    const crosses = between.some(
      (other) =>
        Math.sign(index(from) - index(other.from)) !== Math.sign(index(to) - index(other.to)),
    );

    if (down.has(from.key) || up.has(to.key) || crosses) {
      continue;
    }

    down.set(from.key, { to, shift: candidate.shift });
    up.add(to.key);
    between.push({ from, to });
  }

  // The runs, each from a slot nothing leads into, with each slot's place off the run's first.
  const runs: { slot: Slot; offset: number }[][] = [];

  for (const slots of layers) {
    for (const slot of slots) {
      if (up.has(slot.key) || !down.has(slot.key)) {
        continue;
      }

      const run = [{ slot, offset: 0 }];

      for (let next = down.get(slot.key); next; next = down.get(next.to.key)) {
        run.push({ slot: next.to, offset: (run.at(-1)?.offset ?? 0) + next.shift });
      }

      runs.push(run);
    }
  }

  runs.sort((a, b) => b.length - a.length);

  // Each slot of a straight piece, and its place.
  const straight = new Map<Slot, number>();

  for (const run of runs) {
    // The pieces of the run: their members, the room they share, and the sum of their places.
    const pieces: { members: typeof run; low: number; high: number; sum: number }[] = [];

    for (const member of run) {
      const { slot, offset } = member;
      const [low, high] = room(layers[slot.layer] ?? [], index(slot), gap);
      const last = pieces.at(-1);
      const shared: [number, number] = last
        ? [Math.max(last.low, low - offset), Math.min(last.high, high - offset)]
        : [low - offset, high - offset];

      if (last && shared[0] <= shared[1] + SLACK) {
        last.members.push(member);
        [last.low, last.high] = shared;
        last.sum += slot.at - offset;
      } else {
        pieces.push({
          members: [member],
          low: low - offset,
          high: high - offset,
          sum: slot.at - offset,
        });
      }
    }

    for (const { members, low, high, sum } of pieces) {
      const at = Math.min(Math.max(sum / members.length, low), Math.max(low, high));

      if (members.length > 1) {
        for (const { slot, offset } of members) {
          slot.at = at + offset;
          straight.set(slot, slot.at);
        }
      }
    }
  }

  return straight;
}

/**
 * Places the nodes of a directed graph in layers, as a flow of steps is drawn (Sugiyama's
 * method): the edges that close a cycle turned back, each node a layer after the nodes that
 * lead to it, the order in each layer swept by the mean place of its neighbours to cross fewer
 * edges, and each node moved as near to its neighbours as the layer lets it. Linked nodes line
 * up by their `anchor`, or by an edge's ports where it gives them (`fromOffset`, `toOffset`), and
 * with `straighten` a chain of them runs straight. The same graph always gives the same places.
 *
 * ```ts
 * const { positions } = layoutLayered(
 *   steps.map((step) => ({ key: step.id, ...sizes[step.id] })),
 *   links.map((link) => ({ from: link.source, to: link.target, fromOffset: rowOf(link) })),
 *   { direction: 'right', anchor: 25, straighten: true },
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
  const links = new Map<string, Link[]>();
  const backs = new Map<string, Link[]>();
  const slotOf = new Map<string, Slot>();

  const add = (slot: Slot) => {
    (layers[slot.layer] ??= []).push(slot);
    links.set(slot.key, []);
    backs.set(slot.key, []);
    slotOf.set(slot.key, slot);
  };

  /*
   * `shift` is how far `to`'s anchor sits off `from`'s when the wire between them runs straight,
   * and `out` and `into` where the wire meets `from` and `to`, 0 to 1, when a port says so.
   */
  const link = (
    from: string,
    to: string,
    shift: number,
    out: number | null,
    into: number | null,
  ) => {
    links.get(from)?.push({ key: to, shift: -shift, port: into, here: out });
    backs.get(to)?.push({ key: from, shift, port: out, here: into });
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

  forward.forEach(({ from, to, edge }, index) => {
    const start = layer.get(from) ?? 0;
    const end = layer.get(to) ?? 0;
    // An edge turned back leaves from its own end and enters at its start.
    const turned = edge.from !== from;
    const leaves = turned ? edge.toOffset : edge.fromOffset;
    const enters = turned ? edge.fromOffset : edge.toOffset;
    const source = slotOf.get(from) as Slot;
    const target = slotOf.get(to) as Slot;
    const out = leaves === undefined ? null : leaves / (source.before + source.after || 1);
    const into = enters === undefined ? null : enters / (target.before + target.after || 1);
    // From the anchor to the port, at either end.
    const first = leaves === undefined ? 0 : leaves - source.before;
    const last = enters === undefined ? 0 : target.before - enters;
    let previous = from;

    for (let at = start + 1; at < end; at += 1) {
      const key = `\u0000${index}:${at}`;
      add({ key, node: null, layer: at, before: 0, after: 0, at: 0 });
      link(previous, key, previous === from ? first : 0, previous === from ? out : null, null);
      previous = key;
    }

    link(
      previous,
      to,
      (previous === from ? first : 0) + last,
      previous === from ? out : null,
      into,
    );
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
        // A port puts the slot within its neighbour's place by where on it the wire meets it,
        // so the nodes a card's rows lead to keep the order of the rows.
        const around = (neighbours.get(slot.key) ?? []).map(
          ({ key, port }) => (indexOf.get(key) ?? 0) + (port === null ? 0 : port / 2),
        );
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

  /*
   * Each slot drawn to its neighbours, layer by layer, down and up. The slots `held` keep their
   * places, as far as the slots that push against them let them.
   */
  const pull = (held?: Map<Slot, number>) => {
    for (let pass = 0; pass < SWEEPS; pass += 1) {
      const downward = pass % 2 === 0;
      const order = downward
        ? [...layers.keys()].slice(1)
        : [...layers.keys()].toReversed().slice(1);

      for (const i of order) {
        const slots = layers[i] ?? [];
        const neighbours = downward ? backs : links;
        const wanted = slots.map((slot) => {
          const kept = held?.get(slot);

          if (kept !== undefined) {
            return kept;
          }

          const around = (neighbours.get(slot.key) ?? []).map(
            ({ key, shift }) => (slotOf.get(key)?.at ?? 0) + shift,
          );
          return around.length > 0
            ? around.reduce((sum, value) => sum + value, 0) / around.length
            : slot.at;
        });

        settle(slots, wanted, nodesep, held && slots.map((slot) => (held.has(slot) ? HOLD : 1)));
      }
    }
  };

  pull();

  if (options.straighten) {
    // The straight runs held, the rest drawn to their neighbours again around them.
    const straight = straighten(layers, backs, slotOf, nodesep);
    pull(straight);

    for (const [slot, at] of straight) {
      slot.at = at;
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
