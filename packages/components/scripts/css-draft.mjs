import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
/*
 * Step 2 of docs/css-proposal.md: a draft of each component's CSS, written from its recipes. It
 * imports the built `*.styles.js` (run `pnpm build` first), walks every recipe's `base`, `slots`,
 * `variants`, `compoundVariants` and `compoundSlots` (`extend` merged in), and writes nested rules in
 * `@layer components`, selected by `data-slot` and the variants' `data-*`, with `@apply` of the
 * same classes. A recipe's slot finds its element's `data-slot` in the TSX: the element whose
 * `className` calls `styles.trigger()` is a `Sdk.PopoverTrigger`, or a `<div data-slot="…">`.
 *
 * The draft is where step 3 starts for a component, not CSS to ship: it's regenerated from the
 * recipes as they are then, and nothing loads it. Tones still come once per tone, shared pieces are
 * pasted where they're used, and a slot whose element has no `data-slot` yet gets the name it
 * should take (`<component>-<part>`), listed in the report.
 *
 *   node scripts/css-draft.mjs [component …]
 *
 * writes `.css-draft/<component>.css` and `.css-draft/report.md`, then compiles every draft with
 * the theme to check each `@apply`, and measures the CSS.
 */
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';

import { parseSync } from 'oxc-parser';

const root = new URL('..', import.meta.url).pathname;
const require = createRequire(`${root}package.json`);
const tailwind = require('@tailwindcss/node');
const lightning = createRequire(require.resolve('@tailwindcss/node'))('lightningcss');

const out = `${root}.css-draft/`;
const only = new Set(process.argv.slice(2));

// The theme without its `@source`: the draft checks classes, it doesn't scan files.
const themeCss = `@import 'tailwindcss';\n${readFileSync(`${root}src/styles/theme.css`, 'utf8').replace(/^@source .*$/gm, '')}`;
const base = `${root}src/styles`;
// Tailwind's own check of a class, which its IntelliSense uses too: no stable API offers it.
// oxlint-disable-next-line no-underscore-dangle
const design = await tailwind.__unstable__loadDesignSystem(themeCss, { base });

const kebab = (name) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`).replace(/^-/, '');
const stem = (recipe) => kebab(recipe.replace(/Styles$/, ''));
const words = (value) =>
  [value ?? []]
    .flat(Infinity)
    .filter((item) => typeof item === 'string')
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);

/* ---------- Classes ---------- */

const valid = new Map();

function isValid(token) {
  if (!valid.has(token)) {
    valid.set(token, design.candidatesToCss([token])[0] !== null);
  }

  return valid.get(token);
}

/** A class's variants and its utility: `group-data-open/x:hover:flex` → [['group-data-open/x', 'hover'], 'flex']. */
function split(token) {
  const parts = [];
  let depth = 0;
  let start = 0;

  for (let index = 0; index < token.length; index++) {
    const char = token[index];

    if (char === '[' || char === '(') {
      depth++;
    } else if (char === ']' || char === ')') {
      depth--;
    } else if (char === ':' && depth === 0) {
      parts.push(token.slice(start, index));
      start = index + 1;
    }
  }

  parts.push(token.slice(start));

  return [parts.slice(0, -1), parts.at(-1)];
}

const isMarker = (token) => /^(group|peer)(\/[\w-]+)?$/.test(token);

/** What a `group-*` variant asks of the group, from Tailwind itself: its selector and at-rules. */
const groupConditions = new Map();

function groupCondition(variant) {
  if (!groupConditions.has(variant)) {
    const css = design.candidatesToCss([`${variant}:[--draft:1]`])[0];
    const match = css && /:is\((.*) \.[^\s]+\)\s*\{/.exec(css);
    const wrappers = css
      ? [...css.matchAll(/^\s*(@(?:media|supports|container)[^{]+)\{/gm)].map((m) => m[1].trim())
      : [];

    groupConditions.set(variant, match ? { selector: match[1], wrappers } : null);
  }

  return groupConditions.get(variant);
}

/* ---------- Recipes ---------- */

const recipes = new Map();

for (const component of readdirSync(`${root}dist/components`)) {
  for (const file of readdirSync(`${root}dist/components/${component}`)) {
    if (!file.endsWith('.styles.js')) {
      continue;
    }

    const module = await import(`${root}dist/components/${component}/${file}`);

    for (const [name, recipe] of Object.entries(module)) {
      if (typeof recipe === 'function' && recipe.variantKeys !== undefined) {
        recipes.set(name, { name, component, recipe });
      }
    }
  }
}

/*
 * tv hands a recipe with `extend` already merged: its `base`, `variants` and `compoundVariants`
 * hold the parent's too (icon-button's `baseButtonStyles`). So the recipe is read as it is, and
 * `extend` is only how its classes got there.
 */
const chain = (recipe) => [recipe];

function slotsOf(recipe) {
  const names = new Set(['base']);

  for (const part of chain(recipe)) {
    for (const slot of Object.keys(part.slots ?? {})) {
      names.add(slot);
    }
  }

  return [...names];
}

function defaultsOf(recipe) {
  return Object.assign({}, ...chain(recipe).map((part) => part.defaultVariants ?? {}));
}

function axesOf(recipe) {
  const axes = new Map();

  for (const part of chain(recipe)) {
    for (const [axis, values] of Object.entries(part.variants ?? {})) {
      const set = axes.get(axis) ?? new Set();

      for (const value of Object.keys(values)) {
        set.add(value);
      }

      axes.set(axis, set);
    }
  }

  return axes;
}

/** Classes given to the slots: a string goes to `base`, an object names its slots. */
function bySlot(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.entries(value).map(([slot, classes]) => [slot, words(classes)]);
  }

  return [['base', words(value)]];
}

/** Every rule of a recipe: a slot, the variants it needs, its classes; in tv's order. */
function rulesOf(recipe) {
  const rules = [];
  const add = (slot, when, classes) => classes.length > 0 && rules.push({ slot, when, classes });

  for (const part of chain(recipe)) {
    add('base', [], words(part.base));

    for (const [slot, classes] of Object.entries(part.slots ?? {})) {
      add(slot, [], words(classes));
    }
  }

  for (const part of chain(recipe)) {
    for (const [axis, values] of Object.entries(part.variants ?? {})) {
      for (const [value, classes] of Object.entries(values)) {
        for (const [slot, list] of bySlot(classes)) {
          add(slot, [{ axis, values: [value] }], list);
        }
      }
    }
  }

  for (const part of chain(recipe)) {
    for (const compound of part.compoundVariants ?? []) {
      const { class: classes, className, ...when } = compound;
      const conditions = Object.entries(when).map(([axis, value]) => ({
        axis,
        values: [value].flat().map(String),
      }));

      for (const [slot, list] of bySlot(classes ?? className)) {
        add(slot, conditions, list);
      }
    }

    for (const compound of part.compoundSlots ?? []) {
      const { slots, class: classes, className, ...when } = compound;
      const conditions = Object.entries(when).map(([axis, value]) => ({
        axis,
        values: [value].flat().map(String),
      }));

      for (const slot of slots) {
        add(slot, conditions, words(classes ?? className));
      }
    }
  }

  return rules;
}

/* ---------- The TSX: which element each slot styles ---------- */

const uses = new Map();
const use = (recipe, slot) => {
  const key = `${recipe}.${slot}`;

  if (!uses.has(key)) {
    uses.set(key, []);
  }

  return uses.get(key);
};

function walk(node, visit, parent = null) {
  if (!node || typeof node !== 'object') {
    return;
  }

  if (Array.isArray(node)) {
    for (const item of node) {
      walk(item, visit, parent);
    }

    return;
  }

  if (typeof node.type === 'string' && visit(node, parent) === false) {
    return;
  }

  for (const [key, value] of Object.entries(node)) {
    if (key !== 'parent' && value && typeof value === 'object') {
      walk(value, visit, node);
    }
  }
}

const lineOf = (code, offset) => code.slice(0, offset).split('\n').length;

function jsxName(name) {
  if (name.type === 'JSXIdentifier') {
    return name.name;
  }

  if (name.type === 'JSXMemberExpression') {
    return `${jsxName(name.object)}.${name.property.name}`;
  }

  return '?';
}

function attribute(opening, name) {
  return opening.attributes.find((attr) => attr.type === 'JSXAttribute' && attr.name.name === name);
}

/** The `data-slot` an element ends up with, and how sure that is. */
function slotOfElement(opening, sourceOf) {
  const name = jsxName(opening.name);
  const render = attribute(opening, 'render')?.value?.expression;

  if (render?.type === 'CallExpression' && render.callee.name === 'withSlot') {
    return { slot: render.arguments[0].value, how: 'withSlot' };
  }

  const own = attribute(opening, 'data-slot')?.value;

  if (/^[a-z]/.test(name)) {
    if (own?.type === 'Literal') {
      return { slot: own.value, how: 'data-slot' };
    }

    if (own) {
      return { slot: null, how: 'data-slot from an expression' };
    }

    return { slot: null, how: `<${name}> without data-slot` };
  }

  // A ui-sdk part (`Sdk.PopoverContent`) or a part of the kit (`Button`): its slot is its name.
  // Anything else (an icon) sets none.
  const part = name.split('.').at(-1);
  const source = sourceOf(name.split('.')[0]) ?? '';

  if (source.startsWith('@ui-sdk/')) {
    return { slot: kebab(part), how: 'ui-sdk part' };
  }

  if (/^(\.|#\/|@jobber-space\/)/.test(source) || source === 'local') {
    const resolved = rootSlot(part);

    return resolved?.slot
      ? { slot: resolved.slot, how: `<${part}>, whose root is ${resolved.how}` }
      : { slot: kebab(part), how: `<${part}>, by its name` };
  }

  return { slot: null, how: `<${name}> from ${source || 'nowhere'}, without data-slot` };
}

/*
 * A part of the kit sets the slot of the element it renders: `<DialogPopup>` is ui-sdk's
 * `dialog-popup`, a local `<ImageViewerButton>` whatever its own root is. Each function's last
 * `return` of JSX, past providers and fragments, is its root.
 */
const roots = new Map();
const resolving = new Set();

function rootSlot(name) {
  const entry = roots.get(name);

  if (!entry || resolving.has(name)) {
    return null;
  }

  resolving.add(name);

  const slot = slotOfElement(entry.opening, entry.sourceOf);

  resolving.delete(name);

  return slot;
}

function unwrap(node) {
  let current = node;

  while (current?.type === 'ParenthesizedExpression') {
    current = current.expression;
  }

  while (
    current &&
    (current.type === 'JSXFragment' ||
      (current.type === 'JSXElement' &&
        /(Context|Provider)$/.test(jsxName(current.openingElement.name))))
  ) {
    current = current.children.find(
      (item) => item.type === 'JSXElement' || item.type === 'JSXFragment',
    );
  }

  return current?.type === 'JSXElement' ? current.openingElement : null;
}

const parsed = new Map();

function parse(path) {
  if (!parsed.has(path)) {
    const code = readFileSync(`${root}${path}`, 'utf8');
    const { program } = parseSync(path, code, { lang: 'tsx' });
    const sources = new Map();

    walk(program, (node) => {
      if (node.type === 'ImportDeclaration') {
        for (const specifier of node.specifiers) {
          sources.set(specifier.local.name, node.source.value);
        }
      }

      if (node.type === 'FunctionDeclaration' && node.id) {
        sources.set(node.id.name, 'local');
      }
    });

    parsed.set(path, { code, program, sources });
  }

  return parsed.get(path);
}

const tsxFiles = [];

for (const component of readdirSync(`${root}src/components`)) {
  for (const file of readdirSync(`${root}src/components/${component}`)) {
    if (file.endsWith('.tsx')) {
      tsxFiles.push({ component, path: `src/components/${component}/${file}` });
    }
  }
}

for (const { path } of tsxFiles) {
  const { program, sources } = parse(path);

  walk(program, (node) => {
    if (node.type === 'FunctionDeclaration' && /^[A-Z]/.test(node.id?.name ?? '') && node.body) {
      const returns = node.body.body.filter((statement) => statement.type === 'ReturnStatement');
      const opening = unwrap(returns.at(-1)?.argument);

      if (opening && !roots.has(node.id.name)) {
        roots.set(node.id.name, { opening, sourceOf: (name) => sources.get(name) });
      }
    }
  });
}

for (const { component, path } of tsxFiles) {
  const { code, program, sources } = parse(path);

  const imported = new Set();
  const bound = new Map();
  const locals = new Map();

  walk(program, (node) => {
    if (node.type === 'ImportDeclaration' && /\.styles(\.js)?$/.test(node.source.value)) {
      for (const specifier of node.specifiers) {
        if (recipes.has(specifier.imported?.name)) {
          bound.set(specifier.local.name, { recipe: specifier.imported.name });
          imported.add(specifier.imported.name);
        }
      }
    }
  });

  const recipeOf = (expression) => {
    if (expression?.type !== 'CallExpression') {
      return null;
    }

    const callee = expression.callee;

    if (callee.type === 'Identifier' && callee.name === 'variantCache') {
      return recipeOf({ type: 'CallExpression', callee: expression.arguments[0], arguments: [] });
    }

    if (callee.type === 'Identifier') {
      return bound.get(callee.name)?.recipe ?? null;
    }

    return null;
  };

  walk(program, (node) => {
    if (node.type !== 'VariableDeclarator' || !node.init) {
      return;
    }

    const recipe = recipeOf(node.init);

    if (node.id.type === 'Identifier') {
      if (recipe) {
        bound.set(node.id.name, { recipe });
      } else {
        locals.set(node.id.name, node.init);
      }
    } else if (node.id.type === 'ObjectPattern' && recipe) {
      for (const property of node.id.properties) {
        if (property.type === 'Property') {
          bound.set(property.value.name, { recipe, slot: property.key.name });
        }
      }
    }
  });

  // The recipes a call can mean when its object isn't bound here: one from a context.
  const near = [...recipes.values()].filter(
    (entry) => imported.has(entry.name) || entry.component === component,
  );

  function calls(expression, found, seen = new Set()) {
    walk(expression, (node, parent) => {
      const isName =
        parent?.type === 'MemberExpression' && parent.property === node && !parent.computed;

      if (node.type === 'Identifier' && !isName && locals.has(node.name) && !seen.has(node.name)) {
        seen.add(node.name);
        calls(locals.get(node.name), found, seen);
      }

      if (node.type !== 'CallExpression') {
        return;
      }

      const callee = node.callee;
      const first = node.arguments[0];
      const axes =
        first?.type === 'ObjectExpression'
          ? first.properties.map((property) => property.key?.name).filter(Boolean)
          : [];

      if (
        callee.type === 'MemberExpression' &&
        !callee.computed &&
        callee.object.type === 'Identifier'
      ) {
        const slot = callee.property.name;
        const known = bound.get(callee.object.name)?.recipe;
        const candidates = known
          ? [known]
          : near.filter((entry) => slotsOf(entry.recipe).includes(slot)).map((entry) => entry.name);

        if (
          candidates.length > 0 &&
          (!known || slotsOf(recipes.get(known).recipe).includes(slot))
        ) {
          found.push({
            recipe: candidates[0],
            slot,
            axes,
            guessed: !known,
            ambiguous: candidates.length > 1,
          });
        }
      } else if (callee.type === 'Identifier' && bound.has(callee.name)) {
        const { recipe, slot = 'base' } = bound.get(callee.name);

        found.push({ recipe, slot, axes, guessed: false, ambiguous: false });
      }
    });
  }

  walk(program, (node) => {
    if (node.type !== 'JSXOpeningElement') {
      return;
    }

    for (const attr of node.attributes) {
      if (attr.type !== 'JSXAttribute' || !/^(className|[a-z]\w*ClassName)$/.test(attr.name.name)) {
        continue;
      }

      const found = [];

      calls(attr.value, found);

      const element =
        attr.name.name === 'className'
          ? slotOfElement(node, (name) => sources.get(name))
          : { slot: null, how: `${attr.name.name} on <${jsxName(node.name)}>` };

      for (const call of found) {
        use(call.recipe, call.slot).push({
          ...element,
          axes: call.axes,
          guessed: call.guessed,
          ambiguous: call.ambiguous,
          at: `${path}:${lineOf(code, node.start)}`,
        });
      }
    }
  });
}

/* ---------- The draft ---------- */

const selectorOf = (slots) =>
  slots.length === 1
    ? `[data-slot='${slots[0]}']`
    : `:is(${slots.map((slot) => `[data-slot='${slot}']`).join(', ')})`;
const listOf = (slots) => slots.map((slot) => `[data-slot='${slot}']`).join(',\n');

function attrOf(axis, value, defaults) {
  const name = `data-${kebab(axis)}`;

  if (value === 'true') {
    return `[${name}]`;
  }

  if (value === 'false') {
    return `:not([${name}])`;
  }

  return String(defaults[axis]) === value
    ? `:is([${name}='${value}'], :not([${name}]))`
    : `[${name}='${value}']`;
}

function conditionOf(when, defaults) {
  return when
    .map(({ axis, values }) =>
      values.length === 1
        ? attrOf(axis, values[0], defaults)
        : `:is(${values.map((value) => attrOf(axis, value, defaults)).join(', ')})`,
    )
    .join('');
}

// Each slot's elements, by their data-slot; a slot no element names gets the one it should take.
function elementsOf({ name, recipe }) {
  const elements = new Map();

  for (const slot of slotsOf(recipe)) {
    const found = uses.get(`${name}.${slot}`) ?? [];
    const named = [...new Set(found.map((item) => item.slot).filter(Boolean))];
    const fallback = slot === 'base' ? stem(name) : `${stem(name)}-${kebab(slot)}`;

    elements.set(slot, {
      found,
      slots: named.length > 0 ? named : [fallback],
      missing: named.length === 0,
    });
  }

  return elements;
}

// The named groups (`group/chart-plot`) every recipe sets, and on which elements.
const namedGroups = new Map();

for (const entry of recipes.values()) {
  const elements = elementsOf(entry);

  for (const rule of rulesOf(entry.recipe)) {
    for (const token of rule.classes) {
      const marker = /^group\/([\w-]+)$/.exec(token);

      if (marker && !namedGroups.has(marker[1])) {
        namedGroups.set(marker[1], elements.get(rule.slot).slots);
      }
    }
  }
}

function child(parent, key) {
  if (!parent.children.has(key)) {
    parent.children.set(key, { classes: [], children: new Map() });
  }

  return parent.children.get(key);
}

const report = [];
const totals = { recipes: 0, classes: 0, rules: 0, missing: 0, merged: 0 };
const dropped = new Map();
const files = new Map();

for (const entry of recipes.values()) {
  if (only.size > 0 && !only.has(entry.component)) {
    continue;
  }

  const { name, component, recipe } = entry;
  const defaults = defaultsOf(recipe);
  const slots = slotsOf(recipe);
  const rules = rulesOf(recipe);
  const notes = [];

  totals.recipes++;

  const elements = elementsOf(entry);

  const styled = slots.filter((slot) => rules.some((rule) => rule.slot === slot));

  // The element that carries the variants' data-*: the one the TSX hands them to, else the root.
  const given = styled.filter((slot) =>
    elements.get(slot).found.some((item) => item.axes.length > 0),
  );
  const holder = given.includes('base')
    ? 'base'
    : (given[0] ??
      (styled.includes('base') ? 'base' : styled.includes('root') ? 'root' : styled[0]));

  // The nested CSS: a tree of selectors under each slot's own, in the recipe's order.
  const tree = new Map();
  const node = (slot) => {
    if (!tree.has(slot)) {
      tree.set(slot, { classes: [], children: new Map() });
    }

    return tree.get(slot);
  };
  // A group of this recipe's own, else a named one another recipe sets (a chart's plot).
  const markers = new Map();

  for (const rule of rules) {
    for (const token of rule.classes) {
      const marker = /^group(?:\/([\w-]+))?$/.exec(token);

      if (marker) {
        markers.set(marker[1] ?? '', elements.get(rule.slot).slots);
      }
    }
  }

  for (const [group, slots] of namedGroups) {
    if (!markers.has(group)) {
      markers.set(group, slots);
    }
  }

  for (const rule of rules) {
    let target = node(rule.slot);

    if (rule.when.length > 0) {
      const condition = conditionOf(rule.when, defaults);
      const key =
        rule.slot === holder
          ? `&${condition}`
          : `${selectorOf(elements.get(holder).slots)}${condition} &`;

      target = child(target, key);
    }

    for (const token of rule.classes) {
      totals.classes++;

      if (isMarker(token)) {
        continue;
      }

      const [variants, utility] = split(token);
      const group = variants[0]?.startsWith('group-') ? variants[0] : null;

      if (group) {
        const groupName = /\/([\w-]+)$/.exec(group)?.[1] ?? '';
        const condition = groupCondition(group);
        const slot = markers.get(groupName);

        if (condition && slot !== undefined) {
          const rest = [...variants.slice(1), utility].join(':');

          if (!isValid(rest)) {
            dropped.set(token, `${component}: ${name}`);
            continue;
          }

          const self = selectorOf(slot);
          let inner = target;

          for (const wrapper of condition.wrappers) {
            inner = child(inner, wrapper);
          }

          inner = child(
            inner,
            `${condition.selector.replace(/:where\(\.group(?:\\\/[\w-]+)?\)/, self)} &`,
          );
          inner.classes.push(rest);
          continue;
        }

        notes.push(
          `\`${token}\`: no \`group${groupName ? `/${groupName}` : ''}\` in this recipe, kept as it is`,
        );
      } else if (variants.some((variant) => variant.startsWith('peer-'))) {
        notes.push(`\`${token}\`: a \`peer-*\` variant, kept as it is`);
      }

      if (isValid(token)) {
        target.classes.push(token);
      } else {
        dropped.set(token, `${component}: ${name}`);
      }
    }
  }

  // Each slot's classes, as tv gives them, against the draft's for the same variants.
  const axes = axesOf(recipe);
  const cases = [defaults];

  for (const [axis, values] of axes) {
    for (const value of values) {
      if (String(defaults[axis]) !== value) {
        cases.push({
          ...defaults,
          [axis]: value === 'true' ? true : value === 'false' ? false : value,
        });
      }
    }
  }

  for (const props of cases) {
    const result = recipe(props);

    for (const slot of slots) {
      const fromTv = new Set(
        words(typeof result === 'string' ? (slot === 'base' ? result : '') : result[slot]?.()),
      );
      const effective = (axis) =>
        String(props[axis] ?? (axes.get(axis)?.has('false') ? 'false' : undefined));
      const fromDraft = new Set(
        rules
          .filter(
            (rule) =>
              rule.slot === slot &&
              rule.when.every(({ axis, values }) => values.includes(effective(axis))),
          )
          .flatMap((rule) => rule.classes),
      );

      for (const token of fromTv) {
        if (!fromDraft.has(token)) {
          totals.missing++;
          notes.push(
            `\`${slot}\` with ${JSON.stringify(props)}: tv gives \`${token}\`, the draft doesn't`,
          );
        }
      }

      for (const token of fromDraft) {
        if (!fromTv.has(token) && !isMarker(token)) {
          totals.merged++;
        }
      }
    }
  }

  // The CSS text.
  const print = (selector, item, indent) => {
    const pad = '  '.repeat(indent);
    let text = `${pad}${selector.replaceAll('\n', `\n${pad}`)} {\n`;

    if (item.classes.length > 0) {
      text += `${pad}  @apply ${item.classes.join(' ')};\n`;
    }

    for (const [key, sub] of item.children) {
      text += print(key, sub, indent + 1);
    }

    return `${text}${pad}}\n`;
  };

  let css = `  /* ${name} */\n`;

  for (const [slot, item] of tree) {
    if (item.classes.length > 0 || item.children.size > 0) {
      css += print(listOf(elements.get(slot).slots), item, 1);
      totals.rules++;
    }
  }

  files.set(component, `${files.get(component) ?? ''}${css}`);

  // The report: where each slot was found, and what step 3 has to look at.
  const lines = [
    `### ${name} (\`${component}\`)`,
    '',
    '| Slot | data-slot | Found at |',
    '| --- | --- | --- |',
  ];

  for (const slot of styled) {
    const { found, slots: named, missing } = elements.get(slot);
    const where =
      found.length > 0
        ? [
            ...new Set(
              found.map(
                (item) =>
                  `${item.at} (${item.how}${item.guessed ? ', by slot name' : ''}${item.ambiguous ? ', ambiguous' : ''})`,
              ),
            ),
          ].join('<br>')
        : 'not in the TSX';

    lines.push(
      `| \`${slot}\`${slot === holder ? ' (variants)' : ''} | ${named.map((value) => `\`${value}\``).join(', ')}${missing ? ' **new**' : ''} | ${where} |`,
    );
  }

  if (notes.length > 0) {
    lines.push('', ...[...new Set(notes)].map((note) => `- ${note}`));
  }

  report.push({ component, text: lines.join('\n') });
}

/* ---------- Write, compile, measure ---------- */

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const header = (component) =>
  `/*\n * A draft of ${component}'s CSS from its recipes (scripts/css-draft.mjs). Nothing loads it: step 3 of\n * docs/css-proposal.md finishes it and moves it to src/components/${component}/${component}.css.\n */\n`;

for (const [component, css] of files) {
  writeFileSync(`${out}${component}.css`, `${header(component)}@layer components {\n${css}}\n`);
}

const newSlots = report.filter(({ text }) => text.includes('**new**')).length;

writeFileSync(
  `${out}report.md`,
  [
    '# CSS draft',
    '',
    `${totals.recipes} recipes, ${totals.classes} classes, ${totals.rules} rules in ${files.size} files.`,
    `Classes tv gives that the draft misses: ${totals.missing}. Classes the draft applies that tv's merge drops (the cascade decides them): ${totals.merged}.`,
    '',
    `## Dropped classes (${dropped.size}): they generate no CSS`,
    '',
    ...[...dropped].map(([token, where]) => `- \`${token}\` (${where})`),
    '',
    `## Recipes (${newSlots} with a slot that needs a new data-slot)`,
    '',
    ...report
      .toSorted((a, b) => a.component.localeCompare(b.component))
      .map(({ text }) => `${text}\n`),
  ].join('\n'),
);

const drafts = [...files.keys()].map((component) => `@import '${out}${component}.css';`).join('\n');
const compile = async (css) => (await tailwind.compile(css, { base, onDependency() {} })).build([]);
const minify = (css) =>
  lightning.transform({ filename: 'draft.css', code: Buffer.from(css), minify: true }).code;

const theme = minify(await compile(themeCss));
const all = minify(await compile(`${themeCss}\n${drafts}`));
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

console.log(
  `${totals.recipes} recipes → ${files.size} files in .css-draft/, ${totals.rules} rules from ${totals.classes} classes`,
);
console.log(
  `missed classes: ${totals.missing}, dropped (no CSS): ${dropped.size}, recipes with a new data-slot: ${newSlots}`,
);
console.log(
  `compiled: theme ${kb(theme.length)} min, ${kb(gzipSync(theme).length)} gzip; with the drafts ${kb(all.length)} min, ${kb(gzipSync(all).length)} gzip`,
);
