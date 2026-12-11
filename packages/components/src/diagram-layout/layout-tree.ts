/** A point: a node's top left corner. */
export interface LayoutPoint {
  x: number;
  y: number;
}

/** A node of a tree: its key, its parent's key (`null` for a root) and its measured size. */
export interface TreeLayoutNode {
  key: string;
  parent: string | null;
  /** Its size; `nodeSize` without it. */
  width?: number | undefined;
  height?: number | undefined;
}

/** Two nodes side by side in a row, for `separation`: their keys and their parents'. */
export interface TreeNeighbour {
  key: string;
  parent: string | null;
}

/** Which way a tree grows: its rows top to bottom, or its columns left to right. */
export type TreeDirection = 'down' | 'right';

/**
 * A parent's leaves put one after the other, away from the parent (a column under it, growing
 * down; a row beside it, growing right), so many small leaves make the tree deeper, not wider.
 */
export interface TreeStackOptions {
  /** Whether a leaf may go into its parent's stack. */
  when: (node: TreeLayoutNode) => boolean;
  /** From how many such leaves under one parent they stack; 3 by default. */
  from?: number | undefined;
  /** How many leaves a stack shows, by its parent: the rest get no place. All by default. */
  limit?: number | ((parent: string) => number) | undefined;
  /** Between two leaves of a stack; 8 by default. */
  gap?: number | undefined;
  /** Room after a stack that shows fewer than it holds, for a "show all" of the app's; 0 by default. */
  more?: number | undefined;
}

export interface TreeLayoutOptions {
  /** `down` by default. */
  direction?: TreeDirection | undefined;
  /** A node's width and height when it has none of its own; 200 by 100 by default. */
  nodeSize?: readonly [number, number] | undefined;
  /** Between two neighbours in a row, at a separation of 1; 24 by default. */
  gap?: number | undefined;
  /** Between a row and the next, room for the lines; 56 by default. */
  rowGap?: number | undefined;
  /**
   * How far apart two neighbours in a row are, in widths of a node and its gap: 1 for siblings
   * and 1.25 for the rest by default, as cousins a little further apart.
   */
  separation?: ((a: TreeNeighbour, b: TreeNeighbour) => number) | undefined;
  /** A parent's leaves in a stack; none by default. */
  stack?: TreeStackOptions | undefined;
}

/** A stack of a parent's leaves: the ones it shows, how many it holds, and its box. */
export interface TreeStack {
  parent: string;
  /** The leaves shown, in order; each has its place in `positions`. */
  keys: string[];
  /** Every leaf in it, the ones not shown too. */
  total: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Where a tree's nodes go, from 0, 0, and the size of the whole. */
export interface TreeLayout {
  /** Each placed node's top left corner, by its key. */
  positions: Record<string, LayoutPoint>;
  stacks: TreeStack[];
  width: number;
  height: number;
}

/* A node of the tidy tree: a node of the app's, a stack, or an unseen place under a tall stack. */
interface Item {
  key: string;
  parent: Item | null;
  children: Item[];
  depth: number;
  /** The neighbour `separation` hears of. */
  neighbour: TreeNeighbour;
  /** Its place along its row, in widths of a node and its gap. */
  x: number;
  node?: TreeLayoutNode;
  stack?: TreeLayoutNode[];
}

/*
 * The working state of a node in Buchheim and Walker's walks: its prelim (`z`), its modifier
 * (`m`), its thread (`t`), its ancestor (`a`), the shift and change of the subtrees between
 * (`s`, `c`), its number among its siblings (`i`) and the default ancestor of its children (`A`).
 */
interface Walker {
  item: Item | null;
  parent: Walker | null;
  children: Walker[];
  A: Walker | null;
  a: Walker;
  z: number;
  m: number;
  c: number;
  s: number;
  t: Walker | null;
  i: number;
}

function walker(item: Item | null, i: number): Walker {
  const self = {
    item,
    parent: null,
    children: [],
    A: null,
    z: 0,
    m: 0,
    c: 0,
    s: 0,
    t: null,
    i,
  } as unknown as Walker;

  self.a = self;
  return self;
}

const nextLeft = (v: Walker) => (v.children.length > 0 ? (v.children[0] ?? null) : v.t);
const nextRight = (v: Walker) => (v.children.length > 0 ? (v.children.at(-1) ?? null) : v.t);

/* Moves the subtree of `wp` right by `shift`, spreading it over the subtrees between. */
function moveSubtree(wm: Walker, wp: Walker, shift: number) {
  const change = shift / (wp.i - wm.i);
  wp.c -= change;
  wp.s += shift;
  wm.c += change;
  wp.z += shift;
  wp.m += shift;
}

/* Applies the shifts `moveSubtree` left on a node's children, right to left. */
function executeShifts(v: Walker) {
  let shift = 0;
  let change = 0;

  for (let i = v.children.length - 1; i >= 0; i -= 1) {
    const w = v.children[i];

    if (w) {
      w.z += shift;
      w.m += shift;
      change += w.c;
      shift += w.s + change;
    }
  }
}

const nextAncestor = (vim: Walker, v: Walker, ancestor: Walker) =>
  vim.a.parent === v.parent ? vim.a : ancestor;

/*
 * Lays a tree out tidily (Buchheim, Jünger and Leipert's linear time version of Walker's
 * algorithm): a parent over the middle of its children, subtrees as close as `separation`
 * lets them be, and the same subtree drawn the same wherever it is. Sets each item's `x`.
 */
function tidy(root: Item, separation: (a: Item, b: Item) => number) {
  const sep = (a: Walker, b: Walker) => separation(a.item as Item, b.item as Item);

  // The walkers, parents before children, and a fake parent over the root so the root has
  // siblings like any node.
  const top = walker(root, 0);
  const all: Walker[] = [];
  const queue = [top];

  for (let v = queue.pop(); v; v = queue.pop()) {
    all.push(v);
    v.children = (v.item?.children ?? []).map((child, i) => {
      const w = walker(child, i);
      w.parent = v;
      return w;
    });
    queue.push(...v.children.toReversed());
  }

  // Children before parents, left to right, as the first walk needs them.
  const after: Walker[] = [];
  const visit = (v: Walker) => {
    v.children.forEach(visit);
    after.push(v);
  };

  visit(top);

  const fake = walker(null, 0);
  fake.children = [top];
  top.parent = fake;

  const apportion = (v: Walker, w: Walker | null, start: Walker) => {
    let ancestor = start;

    if (!w) {
      return ancestor;
    }

    let vip: Walker | null = v;
    let vop: Walker = v;
    let vim: Walker | null = w;
    let vom: Walker = v.parent?.children[0] ?? v;
    let sip = vip.m;
    let sop = vop.m;
    let sim = vim.m;
    let som = vom.m;

    for (;;) {
      vim = nextRight(vim);
      vip = nextLeft(vip);

      if (!vim || !vip) {
        break;
      }

      vom = nextLeft(vom) ?? vom;
      vop = nextRight(vop) ?? vop;
      vop.a = v;
      const shift = vim.z + sim - vip.z - sip + sep(vim, vip);

      if (shift > 0) {
        moveSubtree(nextAncestor(vim, v, ancestor), v, shift);
        sip += shift;
        sop += shift;
      }

      sim += vim.m;
      sip += vip.m;
      som += vom.m;
      sop += vop.m;
    }

    if (vim && !nextRight(vop)) {
      vop.t = vim;
      vop.m += sim - sop;
    }

    if (vip && !nextLeft(vom)) {
      vom.t = vip;
      vom.m += sip - som;
      ancestor = v;
    }

    return ancestor;
  };

  // First walk, children before parents: each node's prelim against its left sibling.
  for (const v of after) {
    const siblings = v.parent?.children ?? [];
    const w = v.i > 0 ? (siblings[v.i - 1] ?? null) : null;

    if (v.children.length > 0) {
      executeShifts(v);
      const midpoint = ((v.children[0]?.z ?? 0) + (v.children.at(-1)?.z ?? 0)) / 2;

      if (w) {
        v.z = w.z + sep(v, w);
        v.m = v.z - midpoint;
      } else {
        v.z = midpoint;
      }
    } else if (w) {
      v.z = w.z + sep(v, w);
    }

    if (v.parent) {
      v.parent.A = apportion(v, w, v.parent.A ?? siblings[0] ?? v);
    }
  }

  // Second walk, parents before children: the modifiers summed down to each node.
  fake.m = -top.z;

  for (const v of all) {
    const parentM = v.parent?.m ?? 0;

    if (v.item) {
      v.item.x = v.z + parentM;
    }

    v.m += parentM;
  }
}

/**
 * Places the nodes of a tree, as a chart of an organization is drawn: a parent over the middle
 * of its children, the subtrees as close as they fit (a tidy tree, Buchheim and Walker's), each
 * row as deep as its deepest node. `nodes` in reading order: a parent's children in theirs.
 *
 * With `stack`, three or more leaves of one parent go one after the other, away from it, and
 * take one place in their row; a stack longer than its row keeps its place free in the rows
 * after, so nothing of a neighbour's lands on it.
 *
 * ```ts
 * const { positions } = layoutTree(
 *   teams.map((team) => ({ key: team.id, parent: team.parentId, ...sizes[team.id] })),
 *   { nodeSize: [232, 120], stack: { when: (node) => small.has(node.key), limit: 4 } },
 * );
 * ```
 */
export function layoutTree(
  nodes: readonly TreeLayoutNode[],
  options: TreeLayoutOptions = {},
): TreeLayout {
  const down = (options.direction ?? 'down') === 'down';
  const [defaultWidth, defaultHeight] = options.nodeSize ?? [200, 100];
  const gap = options.gap ?? 24;
  const rowGap = options.rowGap ?? 56;
  const separation =
    options.separation ??
    ((a: TreeNeighbour, b: TreeNeighbour) => (a.parent === b.parent ? 1 : 1.25));

  // Along a row and across rows: width and height growing down, the other way growing right.
  const breadthOf = (node: TreeLayoutNode) =>
    down ? (node.width ?? defaultWidth) : (node.height ?? defaultHeight);
  const depthOf = (node: TreeLayoutNode) =>
    down ? (node.height ?? defaultHeight) : (node.width ?? defaultWidth);

  if (nodes.length === 0) {
    return { positions: {}, stacks: [], width: 0, height: 0 };
  }

  const known = new Set(nodes.map((node) => node.key));
  const parentOf = (node: TreeLayoutNode) =>
    node.parent !== null && known.has(node.parent) ? node.parent : null;

  const children = new Map<string | null, TreeLayoutNode[]>();

  for (const node of nodes) {
    const parent = parentOf(node);
    children.set(parent, [...(children.get(parent) ?? []), node]);
  }

  // The stacks: a parent's leaves that may stack, when there are enough of them.
  const stacked = new Map<string, TreeLayoutNode[]>();
  const inStack = new Set<string>();

  if (options.stack) {
    const { when, from = 3 } = options.stack;

    for (const [parent, list] of children) {
      const leaves = list.filter((node) => !children.has(node.key) && when(node));

      if (parent !== null && leaves.length >= from) {
        stacked.set(parent, leaves);
        leaves.forEach((leaf) => inStack.add(leaf.key));
      }
    }
  }

  const limitOf = (parent: string) => {
    const limit = options.stack?.limit;
    return typeof limit === 'function' ? limit(parent) : (limit ?? Infinity);
  };

  const shownOf = (parent: string) => (stacked.get(parent) ?? []).slice(0, limitOf(parent));
  const stackGap = options.stack?.gap ?? 8;

  // The items of the tidy tree, each node's children in order: a stack where its first leaf was.
  const make = (key: string, parent: Item | null, extra: Partial<Item>): Item => ({
    key,
    parent,
    children: [],
    depth: parent ? parent.depth + 1 : 0,
    neighbour: { key, parent: parent?.neighbour.key ?? null },
    x: 0,
    ...extra,
  });

  const items: Item[] = [];

  const build = (node: TreeLayoutNode, parent: Item | null): Item => {
    const item = make(node.key, parent, { node });
    // A stack or a pad is heard of as its parent's child.
    items.push(item);
    const leaves = stacked.get(node.key);

    for (const child of children.get(node.key) ?? []) {
      if (!inStack.has(child.key)) {
        item.children.push(build(child, item));
      } else if (child === leaves?.[0]) {
        const stack = make(`stack:${node.key}`, item, { stack: leaves });
        items.push(stack);
        item.children.push(stack);
      }
    }

    return item;
  };

  const roots = children.get(null) ?? [];

  // A forest has one unseen root over its roots, a row above them.
  const forest = roots.length > 1;
  const top: Item = forest ? make('', null, {}) : build(roots[0] as TreeLayoutNode, null);

  if (forest) {
    top.depth = -1;
    top.children = roots.map((root) => {
      const item = build(root, null);
      item.parent = top;
      return item;
    });
  }

  // Each row as deep as its deepest node; a row of stacks alone as a node.
  const rows: number[] = [];

  for (const item of items) {
    if (item.node) {
      rows[item.depth] = Math.max(rows[item.depth] ?? 0, depthOf(item.node));
    }
  }

  const rowDepth = (row: number) => rows[row] ?? (down ? defaultHeight : defaultWidth);
  const rowStarts: number[] = [0];

  const rowStart = (row: number) => {
    for (let next = rowStarts.length; next <= row; next += 1) {
      rowStarts.push((rowStarts[next - 1] ?? 0) + rowDepth(next - 1) + rowGap);
    }

    return rowStarts[row] ?? 0;
  };

  const stackLength = (item: Item) => {
    const parent = item.parent?.key ?? '';
    const shown = shownOf(parent);
    const length =
      shown.reduce((sum, leaf) => sum + depthOf(leaf), 0) +
      Math.max(shown.length - 1, 0) * stackGap;

    return shown.length < (item.stack?.length ?? 0)
      ? length + stackGap + (options.stack?.more ?? 0)
      : length;
  };

  // A stack longer than its row reaches into the rows after: unseen pads keep its place there.
  for (const item of items.filter((candidate) => candidate.stack)) {
    const end = rowStart(item.depth) + stackLength(item);
    let holder = item;

    for (let row = item.depth + 1; rowStart(row) < end; row += 1) {
      const pad = make(`${item.key}:pad:${row}`, holder, {});
      holder.children.push(pad);
      holder = pad;
    }
  }

  tidy(top, (a, b) => separation(a.neighbour, b.neighbour));

  // Along a row, a node and its gap per unit: as wide as the widest node.
  const breadth =
    Math.max(down ? defaultWidth : defaultHeight, ...nodes.map((node) => breadthOf(node))) + gap;

  const placed: { key: string; along: number; across: number; breadth: number; depth: number }[] =
    [];
  const stacks: TreeStack[] = [];

  for (const item of items) {
    const along = item.x * breadth;
    const across = rowStart(item.depth);

    if (item.node) {
      const size = breadthOf(item.node);
      placed.push({
        key: item.key,
        along: along - size / 2,
        across,
        breadth: size,
        depth: depthOf(item.node),
      });
      continue;
    }

    const parent = item.parent?.key ?? '';
    const shown = shownOf(parent);
    const size = Math.max(0, ...shown.map(breadthOf));
    let at = across;

    for (const leaf of shown) {
      placed.push({
        key: leaf.key,
        along: along - breadthOf(leaf) / 2,
        across: at,
        breadth: breadthOf(leaf),
        depth: depthOf(leaf),
      });
      at += depthOf(leaf) + stackGap;
    }

    stacks.push({
      parent,
      keys: shown.map((leaf) => leaf.key),
      total: item.stack?.length ?? 0,
      // Along and across for now: turned into x and y below.
      x: along - size / 2,
      y: across,
      width: size,
      height: stackLength(item),
    });
  }

  // From 0, 0: the leftmost and the topmost edges.
  const start = Math.min(...placed.map((place) => place.along), ...stacks.map((stack) => stack.x));
  const end = Math.max(
    ...placed.map((place) => place.along + place.breadth),
    ...stacks.map((stack) => stack.x + stack.width),
  );
  const deepest = Math.max(
    ...placed.map((place) => place.across + place.depth),
    ...stacks.map((stack) => stack.y + stack.height),
  );

  const point = (along: number, across: number): LayoutPoint =>
    down ? { x: along - start, y: across } : { x: across, y: along - start };

  const positions: Record<string, LayoutPoint> = {};

  for (const place of placed) {
    positions[place.key] = point(place.along, place.across);
  }

  return {
    positions,
    stacks: stacks.map((stack) => {
      const at = point(stack.x, stack.y);
      return down
        ? { ...stack, ...at }
        : { ...stack, ...at, width: stack.height, height: stack.width };
    }),
    width: down ? end - start : deepest,
    height: down ? deepest : end - start,
  };
}
