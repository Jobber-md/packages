/*
 * A draft in plain CSS of each of the kit's stylesheets (docs/plain-css-proposal.md, step 2):
 *
 *   node scripts/css-plain-draft.mjs [file …]
 *
 * Without files, every component's file and every shared look (`src/styles/utilities/`). Each is
 * compiled through Tailwind with the bridge, which turns every `@apply` into declarations, and
 * the result is tidied: Tailwind's scale to rem, its theme to values, the `--tw-*` pairs to their
 * property, adjacent rules of one selector to one. The drafts and a report go to `.css-draft/`,
 * which git leaves out: nothing loads a draft, a person finishes it (step 3) into the file.
 *
 * What it leaves to that person, marked `draft:` in the draft and listed in the report:
 * - a shared look (`@apply focus-ring`), which stays one class: the part joins its `:is()` list
 *   (2.6) rather than holding a copy of it;
 * - what Tailwind composes from several variables (`--tw-ring-*`, `--tw-shadow`,
 *   `--tw-translate-*`), to be written whole (2.7);
 * - a declaration that an equal one later in its rule overrode, dropped.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);

const { compile } = require('tailwindcss');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const styles = join(root, 'src/styles');

const utilitiesDir = join(styles, 'utilities');

/* ------------------------------------------------------------------------------------------ */
/* A small parser and printer for nested CSS: rules, at-rules, declarations and comments.      */
/* ------------------------------------------------------------------------------------------ */

const squash = (text) =>
  text.replace(/\s+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim();

/** A statement: a declaration, or an at-rule without a block (`@apply …`). */
function statement(text) {
  const trimmed = text.trim();

  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith('@')) {
    return { type: 'at', prelude: squash(trimmed) };
  }

  const colon = trimmed.indexOf(':');

  return {
    type: 'decl',
    prop: trimmed.slice(0, colon).trim(),
    value: squash(trimmed.slice(colon + 1)),
  };
}

/** The tree of a stylesheet: `{ type: 'root' | 'rule', prelude, nodes }`. */
export function parse(css) {
  const tree = { type: 'root', nodes: [] };
  const stack = [tree];
  let buffer = '';
  let depth = 0;
  let quote = null;

  const top = () => stack[stack.length - 1];

  const flush = () => {
    const node = statement(buffer);

    if (node) {
      top().nodes.push(node);
    }

    buffer = '';
  };

  for (let i = 0; i < css.length; i += 1) {
    const char = css[i];

    if (quote) {
      buffer += char;

      if (char === '\\') {
        i += 1;
        buffer += css[i];
      } else if (char === quote) {
        quote = null;
      }

      continue;
    }

    if (char === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);

      top().nodes.push({ type: 'comment', text: css.slice(i, end + 2) });
      i = end + 1;

      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
    } else if (char === '(' || char === '[') {
      depth += 1;
    } else if (char === ')' || char === ']') {
      depth -= 1;
    }

    if (depth === 0 && char === '{') {
      const node = { type: 'rule', prelude: squash(buffer), nodes: [] };

      top().nodes.push(node);
      stack.push(node);
      buffer = '';
    } else if (depth === 0 && char === ';') {
      flush();
    } else if (depth === 0 && char === '}') {
      flush();
      stack.pop();
    } else {
      buffer += char;
    }
  }

  return tree;
}

/** A comment again at the given indent: its own lines keep their ` * `. */
function printComment(text, pad) {
  return text
    .split('\n')
    .map((line, index) => (index === 0 ? pad + line.trim() : `${pad} ${line.trim()}`))
    .join('\n');
}

/** The tree as CSS, two spaces an indent, a blank line between blocks. */
export function print(nodes, indent = 0) {
  const pad = '  '.repeat(indent);
  const lines = [];
  let previous = null;

  for (const node of nodes) {
    const spaced =
      previous &&
      (node.type === 'rule' || previous.type === 'rule' || node.type === 'comment') &&
      previous.type !== 'comment';

    if (spaced) {
      lines.push('');
    }

    if (node.type === 'rule') {
      lines.push(`${pad}${node.prelude} {`, print(node.nodes, indent + 1), `${pad}}`);
    } else if (node.type === 'decl') {
      const mark = node.mark ? ` /* draft: ${node.mark} */` : '';

      lines.push(`${pad}${node.prop}: ${node.value};${mark}`);
    } else if (node.type === 'at') {
      lines.push(`${pad}${node.prelude};`);
    } else {
      lines.push(printComment(node.text, pad));
    }

    previous = node;
  }

  return lines.filter((line) => line !== '' || lines.length > 0).join('\n');
}

const isStyleRule = (node) => node.type === 'rule' && !node.prelude.startsWith('@');

/** Calls `visit(node, parent, ancestors)` on every node, depth first. */
function walk(tree, visit, ancestors = []) {
  // A copy: a visitor may take its node out of the list, or put another in its place.
  for (const node of tree.nodes.slice()) {
    visit(node, tree, ancestors);

    if (node.type === 'rule') {
      walk(node, visit, [...ancestors, node]);
    }
  }
}

/* ------------------------------------------------------------------------------------------ */
/* What goes into Tailwind: the comments and the shared looks as markers that survive it.      */
/* ------------------------------------------------------------------------------------------ */

/** The kit's `@utility` blocks, from every file of `utilities/`, by name. */
function kitUtilities() {
  const all = new Map();

  for (const file of readdirSync(utilitiesDir).filter((name) => name !== 'index.css')) {
    for (const node of parse(readFileSync(join(utilitiesDir, file), 'utf8')).nodes) {
      if (node.type === 'rule' && node.prelude.startsWith('@utility ')) {
        all.set(node.prelude.slice('@utility '.length), { file, node });
      }
    }
  }

  return all;
}

/*
 * The safe-area family takes a value (`pb-safe-4`), so it stays a utility of the bridge (2.6):
 * a component writes what it gives, and the draft expands it as Tailwind does.
 */
const staysUtility = (name) => name.includes('*') || /(^|-)safe($|-)/.test(name);

/** Each shared look as a marker declaration, so the draft says where a part took it. */
function stubs(utilities) {
  return [...utilities]
    .map(([name, { node }]) =>
      staysUtility(name)
        ? `@utility ${name} {\n${print(node.nodes, 1)}\n}`
        : `@utility ${name} {\n  --draft-uses: ${name};\n}`,
    )
    .join('\n\n');
}

/*
 * Tailwind keeps no comment, so each one goes in as a declaration inside a style rule, or as a
 * rule of its own elsewhere, and comes back from it after.
 */
function hideComments(tree, comments) {
  walk(tree, (node, parent, ancestors) => {
    if (node.type !== 'comment') {
      return;
    }

    const index = comments.push(node.text) - 1;
    const inStyle = ancestors.some(isStyleRule);
    const marker = { type: 'decl', prop: '--draft-comment', value: String(index) };
    const at = parent.nodes.indexOf(node);

    parent.nodes[at] = inStyle
      ? marker
      : { type: 'rule', prelude: `draft-comment-${index}`, nodes: [marker] };
  });
}

function restoreComments(tree, comments) {
  walk(tree, (node, parent) => {
    const at = parent.nodes.indexOf(node);

    if (node.type === 'decl' && node.prop === '--draft-comment') {
      parent.nodes[at] = { type: 'comment', text: comments[Number(node.value)] };
    } else if (node.type === 'rule' && node.prelude.startsWith('draft-comment-')) {
      parent.nodes[at] = { type: 'comment', text: comments[Number(node.prelude.slice(14))] };
    }
  });
}

/*
 * A file of shared looks: each `@utility` becomes the class of the same name in
 * `@layer components` (2.6), and one that takes a value stays a utility, out of the draft.
 */
function utilitiesToClasses(tree, report) {
  const layer = { type: 'rule', prelude: '@layer components', nodes: [] };
  const rest = [];
  let comments = [];

  for (const node of tree.nodes) {
    if (node.type === 'comment') {
      comments.push(node);

      continue;
    }

    const name = node.prelude?.startsWith('@utility ')
      ? node.prelude.slice('@utility '.length)
      : null;

    if (name && staysUtility(name)) {
      report.stays.push(name);
    } else if (name) {
      layer.nodes.push(...comments, { type: 'rule', prelude: `.${name}`, nodes: node.nodes });
    } else if (node.prelude === '@layer components') {
      layer.nodes.push(...comments, ...node.nodes);
    } else {
      rest.push(...comments, node);
    }

    comments = [];
  }

  tree.nodes = [...(layer.nodes.length ? [layer] : []), ...rest, ...comments];
}

/* ------------------------------------------------------------------------------------------ */
/* Tailwind's values, and the tidying of what it gives.                                        */
/* ------------------------------------------------------------------------------------------ */

/** The custom properties declared anywhere in a tree, with their last value. */
function declared(tree) {
  const values = new Map();

  walk(tree, (node) => {
    if (node.type === 'decl' && node.prop.startsWith('--')) {
      values.set(node.prop, node.value);
    }
  });

  return values;
}

/** Each `var(--name[, fallback])` in a value, with where it starts and ends. */
function varsIn(value) {
  const found = [];

  for (
    let start = value.indexOf('var(--');
    start !== -1;
    start = value.indexOf('var(--', start + 1)
  ) {
    let depth = 0;
    let end = start + 3;

    for (; end < value.length; end += 1) {
      depth += value[end] === '(' ? 1 : value[end] === ')' ? -1 : 0;

      if (depth === 0) {
        break;
      }
    }

    const inner = value.slice(start + 4, end);
    let comma = -1;
    let level = 0;

    for (let i = 0; i < inner.length; i += 1) {
      level += inner[i] === '(' ? 1 : inner[i] === ')' ? -1 : 0;

      if (inner[i] === ',' && level === 0) {
        comma = i;
        break;
      }
    }

    found.push({
      start,
      end: end + 1,
      name: (comma === -1 ? inner : inner.slice(0, comma)).trim(),
      fallback: comma === -1 ? null : inner.slice(comma + 1).trim(),
    });
  }

  return found;
}

/** The value with each `var()` that `resolve` answers for replaced, innermost last. */
function replaceVars(value, resolve) {
  let result = value;

  for (const { start, end, name, fallback } of varsIn(value).reverse()) {
    const replacement = resolve(name, fallback);

    if (replacement !== undefined) {
      result = result.slice(0, start) + replacement + result.slice(end);
    }
  }

  return result;
}

const format = (number) => String(Number(number.toFixed(4)));

/** `calc(0.25rem * 5)` → `1.25rem`, over and over, so a calc around it folds too. */
function foldCalc(value) {
  let previous;
  let result = value;

  do {
    previous = result;
    result = result
      .replace(
        /calc\((-?[\d.]+) \/ (-?[\d.]+) \* (-?[\d.]+)(rem|px|%)\)/g,
        (_, a, b, c, unit) => `${format((a / b) * c)}${unit}`,
      )
      .replace(
        /calc\((-?[\d.]+)(rem|px|%) \* (-?[\d.]+)\)/g,
        (_, a, unit, b) => `${format(a * b)}${unit}`,
      )
      .replace(
        /calc\((-?[\d.]+) \* (-?[\d.]+)(rem|px|%)\)/g,
        (_, a, b, unit) => `${format(a * b)}${unit}`,
      )
      .replace(/calc\((-?[\d.]+) ([*/+-]) (-?[\d.]+)\)/g, (_, a, op, b) =>
        format({ '*': a * b, '/': a / b, '+': +a + +b, '-': a - b }[op]),
      )
      .replace(/calc\((-?[\d.]+(?:rem|px|%)?)\)/g, '$1');
  } while (result !== previous);

  return bareZeros(result);
}

/**
 * `0px` → `0`, but outside functions alone: in a sum (`calc()`, `max()`), or in a variable's
 * fallback that ends up in one, a zero without its unit is a number and the declaration is invalid.
 */
function bareZeros(value) {
  let depth = 0;

  return value.replace(/[()]|(?<![\w.-])-?0(?:rem|px)\b/g, (match) => {
    depth += match === '(' ? 1 : match === ')' ? -1 : 0;

    return match === '(' || match === ')' || depth > 0 ? match : '0';
  });
}

/*
 * Every `--tw-*` variable is written as its value: the one its rule sets, or a rule it's nested in
 * on the same element, else its fallback or Tailwind's initial value. Most only carry one
 * utility's value to its property (`font-medium` is `--tw-font-weight` and `font-weight`). These
 * compose one property from several utilities, which may come from a rule beside this one that
 * the draft can't see (a shared look on the same element), so a person checks what they give.
 */
const composed =
  /^--tw-(ring|inset|shadow|translate|scale|rotate|skew|blur|brightness|contrast|grayscale|hue-rotate|invert|saturate|sepia|drop-shadow|backdrop|gradient|mask|outline-offset)/;

/** Whether a nested rule matches the element of its parent (`&:hover`), not another (`& svg`). */
const sameElement = (rule) => rule.prelude.startsWith('@') || /^&[:[.]/.test(rule.prelude);

/** A simple `--tw-*` variable's value where it's read: its rule's, a parent's, or its initial. */
function simpleValue(name, fallback, block, ancestors, initial) {
  const chain = [block];

  for (let i = ancestors.length - 1; i >= 0 && sameElement(chain[chain.length - 1]); i -= 1) {
    chain.push(ancestors[i]);
  }

  for (const [i, rule] of chain.entries()) {
    // Tailwind writes a rule per utility, so `data-selected:ring-2 data-selected:ring-primary` are
    // two with one selector: what the other sets is this one's too.
    const around = chain[i + 1] ?? ancestors[ancestors.length - 1 - i];
    const twins = around?.nodes?.filter((node) => node.prelude === rule.prelude) ?? [rule];
    const own = [rule, ...twins]
      .flatMap((twin) => twin.nodes ?? [])
      .findLast((node) => node.type === 'decl' && node.prop === name);

    if (own) {
      return own.value;
    }
  }

  return fallback ?? initial.get(name) ?? '';
}

/** The top-level parts of a list value (`a, b`), commas inside functions left alone. */
function splitList(value) {
  const parts = [];
  let depth = 0;
  let start = 0;

  for (let i = 0; i < value.length; i += 1) {
    depth += value[i] === '(' ? 1 : value[i] === ')' ? -1 : 0;

    if (value[i] === ',' && depth === 0) {
      parts.push(value.slice(start, i).trim());
      start = i + 1;
    }
  }

  return [...parts, value.slice(start).trim()];
}

/*
 * What the composed values leave once their variables are values: the empty shadows Tailwind
 * starts each layer from, a `+ 0px`, the gradient's variables in a transition's list (the kit
 * transitions no gradient), and a scale or a translate written twice over.
 */
function cleanValue(prop, value) {
  let result = value
    .replace(/calc\(([^()]+) \+ 0(?:px)?\)/g, '$1')
    .replace(/calc\(0(?:px)? \+ ([^()]+)\)/g, '$1');

  if (prop === 'box-shadow') {
    const layers = splitList(result).filter((layer) => layer !== '0 0 #0000');

    result = layers.length ? layers.join(', ') : 'none';
  }

  if (prop === 'transition-property') {
    result = splitList(result)
      .filter((name) => !name.startsWith('--tw-gradient-'))
      .join(', ');
  }

  if (prop === 'scale') {
    const [x, y, z] = result.split(' ');

    result = x === y && z === undefined ? x : result;
  }

  return result.replace(/\s+/g, ' ').trim();
}

/** A selector for the report: a long `:is()` list as its first entry and how many more. */
function shortSelector(prelude) {
  return prelude.replace(/:is\(([^()]*)\)/g, (whole, list) => {
    const entries = splitList(list);

    return entries.length > 3 ? `:is(${entries[0]}, … ${entries.length - 1} more)` : whole;
  });
}

/** Values that may well stand after another of the same property on purpose, as a fallback. */
const fallbackLike = /dvh|svh|lvh|dvw|svw|lvw|-webkit-|cq[whib]|@/;

function tidy(tree, context, report) {
  const { tailwind, initial } = context;

  // Tailwind's own theme (a weight, a default duration) becomes its value, and its scale rem.
  walk(tree, (node, parent, ancestors) => {
    if (node.type !== 'decl') {
      return;
    }

    let value = node.value;

    const reads = varsIn(value).map(({ name }) => name);

    // A `--tw-*` value may read Tailwind's theme, and the theme another of its values.
    for (let round = 0; round < 8; round += 1) {
      const next = replaceVars(value, (name, fallback) =>
        name.startsWith('--tw-')
          ? simpleValue(name, fallback, parent, ancestors.slice(0, -1), initial)
          : tailwind.get(name),
      );

      if (next === value) {
        break;
      }

      value = next;
    }

    node.value = cleanValue(node.prop, foldCalc(value.replace(/\s+/g, ' ').trim()));

    if (!node.prop.startsWith('--tw-') && reads.some((name) => composed.test(name))) {
      node.mark = 'composed from this rule and those it sits in: check it (2.7)';
      report.composed += 1;
    }
  });

  // The variables are read nowhere now.
  walk(tree, (node, parent) => {
    if (node.type === 'decl' && node.prop.startsWith('--tw-')) {
      parent.nodes.splice(parent.nodes.indexOf(node), 1);
    }
  });

  // `color-mix()` stands behind `@supports` for old browsers: the kit's colours need a new one.
  walk(tree, (node, parent) => {
    if (node.type !== 'rule' || !node.prelude.startsWith('@supports (color: color-mix(')) {
      return;
    }

    const at = parent.nodes.indexOf(node);

    for (const decl of node.nodes.filter((child) => child.type === 'decl')) {
      const before = parent.nodes
        .slice(0, at)
        .findLast((child) => child.type === 'decl' && child.prop === decl.prop);

      if (before) {
        before.value = decl.value;
      } else {
        parent.nodes.splice(at, 0, decl);
      }
    }

    parent.nodes.splice(parent.nodes.indexOf(node), 1);
  });

  arrange(tree, report);

  walk(tree, (node, parent, ancestors) => {
    const path = ancestors
      .filter((rule) => rule.prelude !== '@layer components')
      .map((rule) => shortSelector(rule.prelude))
      .join(' → ');

    if (node.type === 'decl' && node.prop === '--draft-uses') {
      const list = parent.prelude?.startsWith(':is(') && context.utilities;

      report.uses.push({ look: node.value, path });
      parent.nodes[parent.nodes.indexOf(node)] = {
        type: 'comment',
        text: list
          ? `/* draft: \`@apply ${node.value}\` for the kit's parts: this list joins \`.${node.value}\`'s selector (2.6). */`
          : `/* draft: \`@apply ${node.value}\`, a shared look: this part joins its :is() list (2.6). */`,
      };
    } else if (node.type === 'decl' && node.value.includes('--tw-')) {
      node.mark = 'a Tailwind variable left, write it whole (2.7)';

      for (const [name] of node.value.matchAll(/--tw-[\w-]+/g)) {
        report.tw.set(name, (report.tw.get(name) ?? 0) + 1);
      }
    }
  });
}

/** Whether a node, or a rule anywhere inside it, sets the property. */
const sets = (node, prop) =>
  node.type === 'decl'
    ? node.prop === prop
    : node.type === 'rule' && node.nodes.some((child) => sets(child, prop));

/** The properties a node sets, its nested rules' too. */
function setsAll(node, found = new Set()) {
  if (node.type === 'decl') {
    found.add(node.prop);
  } else if (node.type === 'rule') {
    for (const child of node.nodes) {
      setsAll(child, found);
    }
  }

  return found;
}

/** The nodes as units: each with the comments right before it, which go where it goes. */
function units(nodes) {
  const result = [];
  let comments = [];

  for (const node of nodes) {
    if (node.type === 'comment') {
      comments.push(node);
    } else {
      result.push({ comments, node });
      comments = [];
    }
  }

  return { result, trailing: comments };
}

/*
 * Tailwind writes a rule per utility, so a part's state comes as several `&[data-ending-style]`,
 * and its own declarations after the nested rules an `@apply` made. A rule joins an earlier one of
 * its selector where no rule between them sets a property it sets; a declaration moves up to the
 * others where no nested rule before it sets the same property. Either way the cascade stays as
 * it was, and a comment moves with what follows it.
 */
function arrange(rule, report) {
  for (const child of rule.nodes) {
    if (child.type === 'rule') {
      arrange(child, report);
    }
  }

  const { result, trailing } = units(rule.nodes);
  const kept = [];

  for (const unit of result) {
    const { node } = unit;
    const earlier =
      node.type === 'rule'
        ? kept.findLastIndex(
            (other) => other.node.type === 'rule' && other.node.prelude === node.prelude,
          )
        : -1;
    const props = earlier === -1 ? null : setsAll(node);
    const clear =
      earlier !== -1 &&
      kept.slice(earlier + 1).every((other) => [...props].every((prop) => !sets(other.node, prop)));

    if (clear) {
      kept[earlier].node.nodes.push(...unit.comments, ...node.nodes);
      arrange(kept[earlier].node, report);
    } else {
      kept.push(unit);
    }
  }

  const prelude = rule.prelude ?? '';
  const declarations =
    isStyleRule(rule) || prelude.startsWith('@media') || prelude.startsWith('@supports');

  if (!declarations) {
    rule.nodes = [...kept.flatMap((unit) => [...unit.comments, unit.node]), ...trailing];

    return;
  }

  const head = [];
  const rest = [];

  for (const unit of kept) {
    const blocked = rest.some(
      (before) => before.node.type === 'rule' && sets(before.node, unit.node.prop),
    );

    (unit.node.type === 'decl' && !blocked ? head : rest).push(unit);
  }

  // A declaration that a later one of the same property in its rule overrides is dropped.
  const decls = head.map((unit) => unit.node);
  const survivors = head.filter(({ node }, index) => {
    if (node.prop.startsWith('--draft-')) {
      return true;
    }

    const later = decls.slice(index + 1).find((other) => other.prop === node.prop);

    if (!later) {
      return true;
    }

    if (later.value === node.value) {
      return false;
    }

    if (fallbackLike.test(later.value) || fallbackLike.test(node.value)) {
      return true;
    }

    report.dropped.push(
      `${shortSelector(prelude)} { ${node.prop}: ${node.value} } → ${later.value}`,
    );

    return false;
  });

  rule.nodes = [
    ...[...survivors, ...rest].flatMap((unit) => [...unit.comments, unit.node]),
    ...trailing,
  ];
}

/* ------------------------------------------------------------------------------------------ */
/* One file.                                                                                   */
/* ------------------------------------------------------------------------------------------ */

async function loadStylesheet(id, from) {
  const path = id === 'tailwindcss' ? require.resolve('tailwindcss/index.css') : resolve(from, id);

  return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
}

let shared;

/** What every draft compiles with: the kit's looks as markers, and Tailwind's own values. */
async function sharedContext() {
  if (shared) {
    return shared;
  }

  const utilities = kitUtilities();
  const stubFile = join(root, '.css-draft', 'stubs.css');

  mkdirSync(dirname(stubFile), { recursive: true });
  writeFileSync(stubFile, stubs(utilities));

  const imports = [
    `@import 'tailwindcss';`,
    `@import '${join(styles, 'tokens.css')}';`,
    `@import '${join(styles, 'themes/default.css')}';`,
    `@import '${stubFile}';`,
    `@import '${join(styles, 'bridge.css')}';`,
  ].join('\n');

  shared = { imports, utilities };

  return shared;
}

/** The draft of one stylesheet, and what it leaves to a person. */
export async function draft(file) {
  const { imports } = await sharedContext();
  const source = readFileSync(file, 'utf8');
  const tree = parse(source);
  const report = {
    file: file.startsWith(root) ? relative(root, file) : file,
    uses: [],
    composed: 0,
    tw: new Map(),
    dropped: [],
    stays: [],
  };

  // What stands before the first block is the file's own heading, kept as it is.
  const heading = [];

  while (tree.nodes[0]?.type === 'comment') {
    heading.push(tree.nodes.shift());
  }

  if (file.startsWith(utilitiesDir)) {
    utilitiesToClasses(tree, report);
  }

  const comments = [];

  hideComments(tree, comments);

  const css = [
    imports,
    'draft-begin {\n  --draft: 0;\n}',
    print(tree.nodes),
    'draft-end {\n  --draft: 0;\n}',
  ].join('\n\n');

  const compiler = await compile(css, { base: dirname(file), loadStylesheet });
  const output = parse(compiler.build([]));
  const begin = output.nodes.findIndex((node) => node.prelude === 'draft-begin');
  const end = output.nodes.findIndex((node) => node.prelude === 'draft-end');
  const body = { type: 'root', nodes: output.nodes.slice(begin + 1, end) };

  // Tailwind's theme, as far as this file reads it, and what it starts its `--tw-*` from.
  const theme = output.nodes.find((node) => node.prelude === '@layer theme');
  const tailwind = theme ? declared(theme) : new Map();
  const kit = declared(parse(readFileSync(join(styles, 'tokens.css'), 'utf8')));

  for (const [name] of declared(parse(readFileSync(join(styles, 'themes/default.css'), 'utf8')))) {
    kit.set(name, true);
  }

  for (const name of kit.keys()) {
    tailwind.delete(name);
  }

  const initial = new Map();

  for (const node of output.nodes) {
    if (node.type === 'rule' && node.prelude.startsWith('@property --tw-')) {
      const value = node.nodes.find((decl) => decl.prop === 'initial-value');

      initial.set(node.prelude.slice('@property '.length), value?.value ?? '');
    }
  }

  restoreComments(body, comments);
  tidy(body, { tailwind, initial, utilities: file.startsWith(utilitiesDir) }, report);

  const draftHeading = `/*\n * Draft of ${report.file} in plain CSS, by scripts/css-plain-draft.mjs: nothing loads it.\n * What is marked \`draft:\` is left to a person (.css-draft/report.md).\n */`;

  return {
    css: [draftHeading, ...heading.map((node) => node.text), print(body.nodes)].join('\n\n') + '\n',
    report,
  };
}

/** The report of the drafts, as Markdown. */
function reportMarkdown(reports) {
  const lines = [
    '# Plain CSS drafts',
    '',
    'Written by `scripts/css-plain-draft.mjs` (docs/plain-css-proposal.md, step 2): what each draft leaves to a',
    'person, file by file.',
    '',
  ];

  for (const report of reports) {
    const empty =
      !report.uses.length &&
      !report.composed &&
      !report.tw.size &&
      !report.dropped.length &&
      !report.stays.length;

    lines.push(`## ${report.file}`, '');

    if (empty) {
      lines.push('Nothing left: check it against the baseline.', '');

      continue;
    }

    if (report.uses.length) {
      lines.push('Shared looks it took, to join their `:is()` lists:', '');

      for (const { look, path } of report.uses) {
        lines.push(`- \`${look}\` in \`${path}\``);
      }

      lines.push('');
    }

    if (report.composed) {
      lines.push(
        `Composed by Tailwind from this rule and those it sits in, to check: ${report.composed}.`,
        '',
      );
    }

    if (report.tw.size) {
      lines.push('Tailwind variables left, to write whole:', '');

      for (const [name, count] of report.tw) {
        lines.push(`- \`${name}\` ×${count}`);
      }

      lines.push('');
    }

    if (report.dropped.length) {
      lines.push('Dropped, overridden in the same rule:', '');

      for (const line of report.dropped) {
        lines.push(`- \`${line}\``);
      }

      lines.push('');
    }

    if (report.stays.length) {
      lines.push(
        `Utilities that stay in the bridge (they take a value): ${report.stays.map((name) => `\`${name}\``).join(', ')}.`,
        '',
      );
    }
  }

  return lines.join('\n');
}

/** Every component's file and every file of shared looks. */
export function allFiles() {
  const components = join(root, 'src/components');

  return [
    ...readdirSync(components).flatMap((name) =>
      readdirSync(join(components, name))
        .filter((file) => file.endsWith('.css'))
        .map((file) => join(components, name, file)),
    ),
    ...readdirSync(utilitiesDir)
      .filter((file) => file.endsWith('.css') && file !== 'index.css')
      .map((file) => join(utilitiesDir, file)),
  ].sort();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const named = process.argv.slice(2).map((file) => resolve(file));
  const files = named.length ? named : allFiles();
  const reports = [];

  for (const file of files) {
    const { css, report } = await draft(file);
    const target = join(root, '.css-draft', relative(join(root, 'src'), file));

    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, css);
    reports.push(report);
  }

  writeFileSync(join(root, '.css-draft', 'report.md'), reportMarkdown(reports));

  console.log(`${files.length} drafts in .css-draft/, what they leave in .css-draft/report.md`);
}
