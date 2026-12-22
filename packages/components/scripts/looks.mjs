/*
 * Writes the looks that components share into each component's own CSS, so that a component's file
 * is all of its look and an app can take one without the others.
 *
 * A look is written once, in src/styles/looks/, as a rule whose list names every part that takes it
 * (`:is(.focus-ring, [data-slot='button'], …)`). From it come:
 *
 * - src/components/<name>/<name>.look.css, the same rules for the component's own parts alone, which
 *   <name>.css imports first, so its own rules still win;
 * - packages/editor/src/editor.look.css, the same for the editor, whose buttons and icons are the
 *   kit's and whose text is an article;
 * - src/styles/shared/<look>.css, the look as a class, for an app's own element.
 *
 * Run after a change to a look (`pnpm --filter @jobber-space/components looks`); test/looks.test.mjs
 * holds the files and the generator the same.
 */
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import postcss from 'postcss';

const src = new URL('../src/', import.meta.url);

/** The looks, in the order their rules must come: a button's colours after the ring they change. */
const looks = [
  'control',
  'focus-ring',
  'icon',
  'list',
  'pending',
  'popup',
  'prose',
  'scrollbar',
  'scroll-fade',
  'sidebar',
  'tap-target',
  'button',
];

/** The components that have CSS of their own, the longest name first: `date-picker` before `date`. */
const components = readdirSync(new URL('components/', src))
  .filter((name) => existsSync(new URL(`components/${name}/${name}.css`, src)))
  .toSorted((a, b) => b.length - a.length);

/** What takes the looks from another package, and the file its share goes to, from src/. */
const guests = { 'text-editor': '../../editor/src/editor.look.css' };

const owners = [...components, ...Object.keys(guests)].toSorted((a, b) => b.length - a.length);

/** Parts whose look is in another component's file. */
const lodgers = {
  'date-range-picker': 'date-picker',
  'text-view': 'text-editor',
  'time-input': 'date-input',
};

/** The component whose part a slot names, among those with CSS of their own unless told others. */
export function ownerOf(slot, names = owners) {
  const starts = (name) => slot === name || slot.startsWith(`${name}-`);
  const lodger = Object.keys(lodgers).find(starts);

  return names === owners && lodger ? lodgers[lodger] : names.find(starts);
}

/** Parts told by a mark, since ui-sdk's part under them keeps its own slot: whose each is. */
const marks = { 'data-dialog-body': 'dialog-body', 'data-drawer-body': 'drawer-body' };

/** Where the bracket at `open` closes. */
export function closing(text, open) {
  let depth = 0;

  for (let at = open; at < text.length; at += 1) {
    depth += { '(': 1, ')': -1 }[text[at]] ?? 0;

    if (depth === 0) {
      return at;
    }
  }

  throw new Error(`An open bracket in ${text}`);
}

/** A selector list's members, a comma inside brackets left alone. */
export function members(list) {
  const found = [];
  let start = 0;

  for (let at = 0; at < list.length; at += 1) {
    if (list[at] === '(') {
      at = closing(list, at);
    } else if (list[at] === ',') {
      found.push(list.slice(start, at));
      start = at + 1;
    }
  }

  return [...found, list.slice(start)].map((one) => one.trim()).filter(Boolean);
}

/** The part a selector starts at: the first slot or mark it names, a condition (`:not`, `:has`) aside. */
export function slotOf(selector) {
  let rest = selector;

  for (let at = rest.search(/:(not|has)\(/); at >= 0; at = rest.search(/:(not|has)\(/)) {
    rest = rest.slice(0, at) + rest.slice(closing(rest, rest.indexOf('(', at)) + 1);
  }

  const [, slot, mark] =
    /\[(?:data-slot='([\w-]+)'|(data-(?:dialog|drawer)-body))\]/.exec(rest) ?? [];

  return slot ?? marks[mark];
}

/** Whose that part is; nothing where the selector names none. */
function owner(selector) {
  const slot = slotOf(selector);

  if (slot === undefined) {
    return undefined;
  }

  const name = ownerOf(slot);

  if (name === undefined) {
    throw new Error(`No component has the part ${slot}`);
  }

  return name;
}

/** A selector without what its brackets hold. */
function own(selector) {
  let out = selector;

  for (let at = out.indexOf('('); at >= 0; at = out.indexOf('(')) {
    out = out.slice(0, at) + out.slice(closing(out, at) + 1);
  }

  return out.trim();
}

/**
 * The selector with only `keep`'s members in each of its lists, or nothing once a list is empty. In
 * a nested rule the lists on the element itself (`&:is(…)`) alone: past a combinator they name its
 * children, which may be any component's (a button's spinner), and a member with one says where the
 * element stands (in a folded sidebar), whoever's it is.
 */
function narrow(selector, keep, nested) {
  let out = '';
  let rest = selector;

  for (;;) {
    const at = rest.search(/:(is|where|not|has)\(/);

    if (at < 0) {
      return out + rest;
    }

    const open = rest.indexOf('(', at);
    const end = closing(rest, open);
    const inside = rest.slice(open + 1, end);
    const child = nested && /[\s>+~]/.test((out + rest.slice(0, at)).trim());
    const place = nested && members(inside).every((one) => /[\s>+~]/.test(own(one)));
    const condition = child || place || /^:(not|has)/.test(rest.slice(at));

    if (condition || !members(inside).some((one) => owner(one) !== undefined)) {
      out += rest.slice(0, end + 1);
    } else {
      const kept = members(inside)
        .map((one) => narrow(one, keep, nested))
        .filter((one) => one !== undefined && keep(owner(one)));

      if (kept.length === 0) {
        return undefined;
      }

      const alone = kept.length === 1 && rest.startsWith(':is(', at) && /^[[.]/.test(kept[0]);

      out += rest.slice(0, at);
      out += alone ? kept[0] : `${rest.slice(at, open + 1)}${kept.join(', ')})`;
    }

    rest = rest.slice(end + 1);
  }
}

/** A look's rules for one component, or for the app's own elements (`undefined`). */
function rulesFor(css, name) {
  const root = postcss.parse(css);

  root.walkComments((comment) => comment.remove());

  const visit = (container, nested) => {
    // A copy: the loop removes nodes from the container.
    const nodes = container.nodes?.slice() ?? [];

    for (const node of nodes) {
      if (node.type === 'rule') {
        // A rule of the look belongs to one kind of element; a state inside it to any that has it.
        const keep = nested
          ? (whose) => whose === undefined || whose === name
          : (whose) => whose === name;

        const kept = members(node.selector)
          .map((one) => narrow(one, keep, nested))
          .filter((one) => one !== undefined && (nested || keep(owner(one))));

        if (kept.length === 0) {
          node.remove();
          continue;
        }

        node.selectors = kept;
        visit(node, true);
      } else if (node.type === 'atrule' && definitions.includes(node.name)) {
        if (name !== undefined) {
          node.remove();
        }

        continue;
      } else if (node.type === 'atrule') {
        visit(node, nested);
      }

      if (node.nodes?.length === 0) {
        node.remove();
      }
    }
  };

  visit(root, false);

  return root;
}

/** On one line, whatever lines the source broke it into. */
const tidy = (text) => text.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')');

/** What foundation.css defines once, for every component's share that names it. */
const definitions = ['keyframes', 'property'];

/** Two spaces a level, a blank line before a block, whatever the source had. */
function print(container, indent = '') {
  return container.nodes
    .map((node, at) => {
      if (node.type === 'decl') {
        return `${indent}${node.prop}: ${tidy(node.value)};`;
      }

      const head =
        node.type === 'rule'
          ? node.selectors.map((one) => tidy(one)).join(`,\n${indent}`)
          : `@${node.name} ${node.params}`.trim();

      return `${at > 0 ? '\n' : ''}${indent}${head} {\n${print(node, `${indent}  `)}\n${indent}}`;
    })
    .join('\n');
}

const source = (look) => readFileSync(new URL(`styles/looks/${look}.css`, src), 'utf8');

/** Every file the looks make, by its path in src/. */
export function lookFiles() {
  const files = {};

  const add = (path, note, parts) => {
    if (parts.length > 0) {
      files[path] =
        `/* Written by scripts/looks.mjs from styles/looks/, never by hand: ${note} */\n${parts.join('\n\n')}\n`;
    }
  };

  const printed = (look, name) => print(rulesFor(source(look), name));

  for (const look of looks) {
    add(
      `styles/shared/${look}.css`,
      `the look as a class, for an app's own element.`,
      [printed(look, undefined)].filter(Boolean),
    );
  }

  for (const name of components.toSorted()) {
    add(
      `components/${name}/${name}.look.css`,
      `what ${name}.css shares with others.`,
      looks.map((look) => printed(look, name)).filter(Boolean),
    );
  }

  for (const [name, path] of Object.entries(guests)) {
    add(
      path,
      `what ${path.split('/').at(-1).replace('.look', '')} shares with the components.`,
      looks.map((look) => printed(look, name)).filter(Boolean),
    );
  }

  return files;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = lookFiles();

  for (const name of components) {
    const path = `components/${name}/${name}.look.css`;

    if (!(path in files)) {
      rmSync(new URL(path, src), { force: true });
    }
  }

  for (const [path, css] of Object.entries(files)) {
    writeFileSync(new URL(path, src), css);
  }
}
