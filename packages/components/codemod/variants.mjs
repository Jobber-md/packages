#!/usr/bin/env node
/*
 * Moves an app to variants by the parts' slots (README, "Moving to variants by slot"). A part's look
 * goes by the axes of the app's list, of which this writes `variant`, `tone`, `size` and `layout`, and
 * the look it has without a value has no name. Run it once, after the upgrade, over the app's sources:
 *
 *   node node_modules/@jobber-space/components/codemod/variants.mjs src [--theme]
 *
 * It rewrites what it can be sure of and lists what it leaves to a person:
 *
 * - an axis under its new name, as a prop (`<Card align="center">` is `<Card layout="centered">`),
 *   in a selector on the part's slot, nested rules too, and in a class on the part
 *   (`data-[align=center]:`);
 * - `<AudioPlayer size="compact">` is `<AudioPlayer compact>`, a CodeBlockContent's `maxHeight` its
 *   length, and `rounded="full"` and an IconTile's `radius="full"` the class `rounded-full`;
 * - `<MenuItem tone="danger">` is `<MenuItem destructive>`;
 * - a type that has another name (`CardAlign` is `CardLayout`);
 * - with `--theme`, for an app whose look is a copy of the theme the kit had: the name of a look a
 *   part has without a value goes (`size="md"`). An app with a look of its own may have a rule for
 *   that name, so without `--theme` it stays, and the type error says where the app's list lacks it.
 *
 * It lists the `<name>Variants` that are gone, `interface Variants` by the parts' names, and what is
 * left of an old attribute where no slot says whose it is.
 */
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { editNested, editSlots, inside } from './defaults.mjs';
import { files, tagAt } from './sources.mjs';

/** An axis's new name by slot, and its values that have another. */
export const movedAxes = {
  card: { align: ['layout', { center: 'centered' }] },
  carousel: { controls: ['layout'], effect: ['variant'] },
  'chart-point-crosshair': { highlight: ['variant'] },
  'data-list': { orientation: ['layout'] },
  'diagram-edge': { weight: ['size'] },
  field: { orientation: ['layout'] },
  'input-group': { surface: ['variant'] },
  'link-overlay-link': { focus: ['variant'] },
  message: { align: ['layout'] },
  skeleton: { surface: ['variant'] },
  status: { overflow: ['layout'] },
  'status-indicator': { placement: ['layout'] },
  'table-cell': { kind: ['variant'] },
  'table-head': { kind: ['variant'] },
  'text-link': { underline: ['variant'] },
};

/** The name the look without a value had, by slot and the axis's name now. */
export const unnamedLooks = {
  'alert-dialog-content': { size: 'md' },
  'audio-player': { variant: 'card' },
  'autocomplete-input': { size: 'md' },
  avatar: { size: 'md' },
  'avatar-group-count': { size: 'md' },
  'avatar-skeleton': { size: 'md' },
  badge: { size: 'sm', variant: 'subtle' },
  'badge-skeleton': { size: 'sm' },
  button: { size: 'md' },
  'button-skeleton': { size: 'md' },
  calendar: { size: 'md' },
  'calendar-months': { size: 'md' },
  'calendar-skeleton': { size: 'md' },
  card: { layout: 'start', size: 'md', variant: 'outline' },
  'card-title': { size: 'md' },
  carousel: { layout: 'below', variant: 'none' },
  'chip-group': { size: 'md', variant: 'outline' },
  'combobox-chips': { size: 'md' },
  'combobox-input': { size: 'md' },
  'command-trigger': { variant: 'raised' },
  'control-skeleton': { size: 'md' },
  'data-list': { layout: 'vertical', size: 'md' },
  'date-input': { size: 'md' },
  'date-picker-group': { size: 'md' },
  'date-range-picker-button': { size: 'md' },
  'diagram-background': { variant: 'dots' },
  'diagram-edge': { size: 'regular', variant: 'solid' },
  'dialog-content': { size: 'md' },
  empty: { layout: 'centered', size: 'section', variant: 'plain' },
  field: { layout: 'vertical' },
  'icon-tile': { size: 'md', variant: 'outline' },
  input: { size: 'md' },
  'input-group': { size: 'md', variant: 'page' },
  'link-overlay-link': { variant: 'card' },
  message: { layout: 'start' },
  'message-bubble': { size: 'md' },
  'navigation-menu-link': { variant: 'default' },
  'navigation-menu-trigger': { variant: 'default' },
  'number-input-group': { size: 'md' },
  'password-input': { size: 'md' },
  'phone-input': { size: 'md' },
  'progress-ring': { size: 'md' },
  radio: { variant: 'check' },
  'row-list': { variant: 'plain' },
  'segmented-control': { size: 'md' },
  'select-trigger': { size: 'md' },
  sidebar: { variant: 'floating' },
  'sidebar-inset': { variant: 'flush' },
  skeleton: { variant: 'page' },
  status: { layout: 'truncate', size: 'md' },
  'status-indicator': { layout: 'inline', size: 'md' },
  table: { layout: 'table', size: 'md' },
  'table-cell': { variant: 'default' },
  'table-head': { variant: 'default' },
  tabs: { size: 'md', variant: 'segmented' },
  'tabs-indicator': { variant: 'segmented' },
  'tabs-list': { variant: 'segmented' },
  'tabs-tab': { size: 'md', variant: 'segmented' },
  'text-link': { variant: 'always' },
  'time-input': { size: 'md' },
  'toggle-group': { variant: 'segmented' },
};

/** The parts whose axes are on an element with a slot of another name. */
const slots = {
  ChartPointTrigger: 'chart-point-crosshair',
  DatePicker: 'date-picker-group',
  DatePickerSkeleton: 'control-skeleton',
  DateRangePicker: 'date-picker-group',
  DateRangePickerSkeleton: 'control-skeleton',
  DateTimePicker: 'date-picker-group',
  DateTimePickerSkeleton: 'control-skeleton',
  FieldSkeleton: 'control-skeleton',
  FormField: 'field',
  NumberInput: 'number-input-group',
};

/** Types under another name. */
const types = {
  CardAlign: 'CardLayout',
  CardHeading: 'CardTitleSize',
  CarouselControls: 'CarouselLayout',
  CarouselEffect: 'CarouselVariant',
  ChartHighlight: 'ChartPointVariant',
  DataListOrientation: 'DataListLayout',
  DiagramEdgeWeight: 'DiagramEdgeSize',
  FieldOrientation: 'FieldLayout',
  InputGroupSurface: 'InputGroupVariant',
  LinkOverlayFocus: 'LinkOverlayVariant',
  MessageAlign: 'MessageLayout',
  SkeletonSurface: 'SkeletonVariant',
  StatusOverflow: 'StatusLayout',
  StatusPlacement: 'StatusIndicatorLayout',
  TableCellKind: 'TableCellVariant',
  TextLinkUnderline: 'TextLinkVariant',
};

/** What is still there: the lists of the axes that aren't a look. */
const lists = new Set([
  'checkVariants',
  'diagramVariants',
  'scrollFadeVariants',
  'separatorVariants',
  'sidebarVariants',
]);

const heights = { sm: '9rem', md: '16rem', lg: '24rem' };

const KIT = String.raw`@jobber-space\/(?:components|form)(?:\/[\w-]+)?`;

/** `CardTitle` as its slot, `card-title`. */
const slotOf = (component) =>
  slots[component] ?? component.replace(/(?<!^)([A-Z])/g, '-$1').toLowerCase();

const own = (table, key) => (Object.hasOwn(table, key) ? table[key] : undefined);

/**
 * An attribute's value with its strings renamed: the whole of it, or a branch of an expression.
 * Nothing for one that is only the name of the look without a value.
 */
function valueOf(raw, renamed, unnamed) {
  const whole = /^(?:(["'])([\w-]*)\1|\{\s*(["'])([\w-]*)\3\s*\})$/.exec(raw);

  if (whole) {
    const value = whole[2] ?? whole[4];

    return value === unnamed ? undefined : raw.replace(value, own(renamed, value) ?? value);
  }

  return raw.replace(
    /((?:[?:]|\?\?|\|\||&&)\s*)(["'])([\w-]+)\2/g,
    (found, before, quote, value) => {
      if (value === unnamed) {
        return `${before}undefined`;
      }

      return `${before}${quote}${own(renamed, value) ?? value}${quote}`;
    },
  );
}

/** A selector's compound on `slot`, its axes under their new names. */
function rename(compound, slot, theme) {
  let out = compound;

  if (slot === 'audio-player') {
    out = out
      .replace(
        /:is\(:not\(\[data-size\]\),\s*\[data-size=(['"]?)full\1\]\)/g,
        ':not([data-compact])',
      )
      .replace(/\[data-size=(['"]?)compact\1\]/g, '[data-compact]')
      .replace(/\[data-size=(['"]?)full\1\]/g, ':not([data-compact])');
  }

  for (const [axis, [name, values = {}]] of Object.entries(own(movedAxes, slot) ?? {})) {
    out = out.replace(
      new RegExp(String.raw`\[data-${axis}(?:=(\\?['"]?)([\w-]+)\1)?\]`, 'g'),
      (found, quote, value, at) => {
        // About something inside the part.
        if (inside(out.slice(0, at))) {
          return found;
        }

        return value === undefined
          ? `[data-${name}]`
          : `[data-${name}=${quote}${own(values, value) ?? value}${quote}]`;
      },
    );
  }

  if (theme) {
    for (const [axis, value] of Object.entries(own(unnamedLooks, slot) ?? {})) {
      const named = String.raw`\[data-${axis}=(\\?['"]?)${value}\1\]`;

      out = out
        .replace(
          new RegExp(String.raw`:is\(\s*:not\(\[data-${axis}\]\),\s*${named}\s*\)`, 'g'),
          `:not([data-${axis}])`,
        )
        .replace(new RegExp(named, 'g'), (found, _quote, at) =>
          inside(out.slice(0, at)) ? found : `:not([data-${axis}])`,
        );
    }
  }

  return out;
}

/** An old attribute that is left, whose slot nothing beside it says. */
const left = [
  [/data-(?:\[)?kind\b/, 'data-kind: a table cell writes data-variant'],
  [/data-(?:\[)?align=\\?['"]?center/, 'data-align: a Card and a Message write data-layout'],
  [/data-(?:\[)?surface\b/, 'data-surface: an InputGroup and a Skeleton write data-variant'],
  [/data-(?:\[)?underline\b/, 'data-underline: a TextLink writes data-variant'],
  [/data-(?:\[)?overflow=/, 'data-overflow: a Status writes data-layout'],
  [/data-(?:\[)?placement\b/, 'data-placement: a StatusIndicator writes data-layout'],
  [/data-(?:\[)?weight\b/, 'data-weight: a DiagramEdge writes data-size'],
  [/data-(?:\[)?highlight\b/, 'data-highlight: a chart point writes data-variant'],
  [/data-(?:\[)?controls\b/, 'data-controls: a Carousel writes data-layout'],
  [/data-(?:\[)?effect\b/, 'data-effect: a Carousel writes data-variant'],
  [/data-(?:\[)?focus=/, 'data-focus: a LinkOverlayLink writes data-variant'],
  [/data-(?:\[)?orientation=\\?['"]?responsive/, 'data-orientation: a Field writes data-layout'],
  [/data-(?:\[)?(?:rounded|radius)\b/, 'data-rounded, data-radius: the corners are a className'],
  [
    /diagram-background['"]?\][^{]*data-variant/,
    "diagram-background: its look is an axis of the surface's, `[data-slot='diagram-surface'][data-background='lines'] > [data-slot='diagram-background']`",
  ],
  [/data-(?:\[)?max-height\b/, "data-max-height: a CodeBlockContent's height is a style"],
];

const notesOf = (text) => left.filter(([pattern]) => pattern.test(text)).map(([, note]) => note);

/** A stylesheet: its selectors moved, and what a person should look at. */
export function transformStyles(source, { theme = false } = {}) {
  const edit = (compound, slot) => rename(compound, slot, theme);
  let text = editNested(editSlots(source, edit), edit);

  // Only a table's cells wrote it, so where they are dressed it is theirs, under a `td` too or a
  // list of both.
  if (/\[data-slot=['"]?table(-cell|-head)?['"]?\]/.test(text)) {
    text = text.replaceAll('[data-kind', '[data-variant');
  }

  return { text, notes: notesOf(text.replace(/\/\*[\s\S]*?\*\//g, '')) };
}

/**
 * Where an attribute's value ends. What `tagAt` gives is where the next one starts, and a spread or a
 * comment may stand between them.
 */
function endOf(tag, from, name) {
  const equals = /^\s*=\s*/.exec(tag.slice(from + name.length));

  if (!equals) {
    return from + name.length;
  }

  const start = from + name.length + equals[0].length;

  if (tag[start] !== '{') {
    return tag.indexOf(tag[start], start + 1) + 1;
  }

  let depth = 0;
  let quote = '';

  for (let at = start; at < tag.length; at += 1) {
    const char = tag[at];

    if (quote) {
      quote = char === quote && tag[at - 1] !== '\\' ? '' : quote;
    } else if (/["'`]/.test(char)) {
      quote = char;
    } else if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;

      if (depth === 0) {
        return at + 1;
      }
    }
  }

  return tag.length;
}

/** `<Button rounded="full">` in classes; nothing where its className isn't a string to add to. */
function rounded(tag, attributes, name) {
  const { from, to } = attributes.get(name);
  const raw = tag.slice(from + name.length, to).trim();
  const after = to + /^\s*/.exec(tag.slice(to))[0].length;
  const value = /^=\{?\s*(["'])([\w-]+)\1\s*\}?$/.exec(raw)?.[2];

  if (value !== 'full') {
    return value === undefined ? undefined : [{ from, to: after, text: '' }];
  }

  const classes = attributes.get('className');

  if (!classes) {
    return [{ from, to, text: 'className="rounded-full"' }];
  }

  const string = /^className=(["'])([^"']*)\1/.exec(tag.slice(classes.from, classes.to));

  return string
    ? [
        { from, to: after, text: '' },
        {
          from: classes.from,
          to: classes.from + string[0].length,
          text: `className=${string[1]}rounded-full ${string[2]}${string[1]}`,
        },
      ]
    : undefined;
}

/** A tag of the kit's part `component`, from after its name to its end. */
function editTag(tag, attributes, component, theme, notes) {
  const slot = slotOf(component);
  const axes = own(movedAxes, slot) ?? {};
  const unnamed = theme ? (own(unnamedLooks, slot) ?? {}) : {};
  const edits = [];

  for (const [name, { from, to }] of attributes) {
    const raw = tag.slice(from, to);
    const value = raw.slice(name.length).replace(/^\s*=\s*/, '');
    // One that goes takes the space after it along.
    const after = to + /^\s*/.exec(tag.slice(to))[0].length;
    const put = (text) => edits.push({ from, to: text === '' ? after : to, text });

    if (component === 'AudioPlayer' && name === 'size') {
      const size = /^\{?\s*["'](\w+)["']\s*\}?$/.exec(value)?.[1];

      if (size === undefined) {
        put(`compact={(${value.slice(1, -1).trim()}) === 'compact'}`);
      } else {
        put(size === 'compact' ? 'compact' : '');
      }
    } else if (/^Menu(Link)?Item$/.test(component) && name === 'tone') {
      const tone = /^\{?\s*["'](\w+)["']\s*\}?$/.exec(value)?.[1];

      if (tone === undefined) {
        put(`destructive={(${value.slice(1, -1).trim()}) === 'danger'}`);
      } else {
        put(tone === 'danger' ? 'destructive' : '');
      }
    } else if (component === 'CodeBlockContent' && name === 'maxHeight') {
      const height = valueOf(value, heights, 'none');

      put(height === undefined ? '' : `maxHeight=${height}`);
    } else if (
      (/^Button(Skeleton)?$/.test(component) && name === 'rounded') ||
      (component === 'IconTile' && name === 'radius')
    ) {
      const change = rounded(tag, attributes, name);

      if (change) {
        edits.push(...change);
      } else {
        notes.push(`${name} on ${component}: the corners are a className now, \`rounded-full\``);
      }
    } else if (value !== '' && (Object.hasOwn(axes, name) || Object.hasOwn(unnamed, name))) {
      const [to_, values = {}] = own(axes, name) ?? [name];
      // DiagramSurface's `background` is the one prop that isn't named as its axis.
      const next = valueOf(value, values, unnamed[to_]);

      if (to_ !== name || next !== value) {
        put(next === undefined ? '' : `${to_}=${next}`);
      }
    }
  }

  if (theme && component === 'DiagramSurface' && attributes.has('background')) {
    const { from, to } = attributes.get('background');

    if (/^background=\{?["']dots["']\}?\s*$/.test(tag.slice(from, to))) {
      edits.push({ from, to: to + /^\s*/.exec(tag.slice(to))[0].length, text: '' });
    }
  }

  let out = tag;

  for (const { from, to, text } of edits.toSorted((a, b) => b.from - a.from)) {
    out = out.slice(0, from) + text + out.slice(to);
  }

  for (const [axis, [name, values = {}]] of Object.entries(axes)) {
    out = out.replace(
      new RegExp(String.raw`(?<![\w-])data-\[${axis}=([\w-]+)\]:`, 'g'),
      (_found, value) => `data-[${name}=${own(values, value) ?? value}]:`,
    );
  }

  return out;
}

/** A script: the parts' props, the selectors in its strings and the types. */
export function transformScript(source, { theme = false } = {}) {
  const notes = [];
  const edit = (compound, slot) => rename(compound, slot, theme);
  let text = editSlots(source, edit);
  const parts = new Map();

  const imports = new RegExp(
    String.raw`(?:import|export)\s+(?:type\s+)?\{([^}]*)\}\s+from\s+['"]${KIT}['"]`,
    'g',
  );

  for (const [, names] of text.matchAll(imports)) {
    for (const part of names.split(',')) {
      const [imported, local = imported] = part
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/);

      if (/^[A-Z]/.test(imported)) {
        parts.set(local, imported);
      } else if (/^\w+Variants$/.test(imported) && !lists.has(imported)) {
        notes.push(`${imported} is gone: a part's values are the app's own list, by its slot`);
      }
    }
  }

  // From the last to the first: a tag inside an attribute (`render={<Card align="center" />}`) is
  // edited before the one that holds it, and the places of those before it stay as they were.
  for (const match of [...text.matchAll(/<([A-Z]\w*)(?=[\s/>])/g)].toReversed()) {
    const component = parts.get(match[1]);

    if (component === undefined) {
      continue;
    }

    const from = match.index + match[0].length;
    const { end, attributes } = tagAt(text, from);
    const tag = text.slice(from, end);
    const places = new Map(
      [...attributes].map(([name, at]) => {
        const start = at.from - from;

        return [name, { from: start, to: endOf(tag, start, name) }];
      }),
    );

    text = text.slice(0, from) + editTag(tag, places, component, theme, notes) + text.slice(end);
  }

  for (const [local, imported] of parts) {
    const name = own(types, imported);

    if (name !== undefined) {
      text = text.replace(new RegExp(String.raw`(?<![.\w$'"-])${imported}(?![\w$])`, 'g'), name);
    } else if (
      ['AudioPlayerSize', 'ButtonRounded', 'CodeBlockMaxHeight', 'IconTileRadius'].includes(
        imported,
      )
    ) {
      notes.push(`${local} is gone, with its axis`);
    }
  }

  if (/interface\s+Variants\b[^{]*\{[^}]*\w/.test(text)) {
    notes.push(
      "interface Variants by the parts' names: write a list by slot (`button`, `card-title`), and `interface Variants extends VariantValues<typeof variants> {}`",
    );
  }

  return { text, notes: [...new Set([...notes, ...notesOf(text)])] };
}

function main(args) {
  const theme = args.includes('--theme');
  const dirs = args.filter((arg) => !arg.startsWith('--'));
  let changed = 0;

  if (dirs.length === 0) {
    console.error(
      'Usage: node node_modules/@jobber-space/components/codemod/variants.mjs <dir>… [--theme]',
    );
    process.exit(1);
  }

  for (const dir of dirs) {
    for (const file of files(dir)) {
      const source = readFileSync(file, 'utf8');
      const { text, notes } = file.endsWith('.css')
        ? transformStyles(source, { theme })
        : transformScript(source, { theme });

      if (text !== source) {
        writeFileSync(file, text);
        changed += 1;
        console.log(`changed ${file}`);
      }

      for (const note of notes) {
        console.log(`  check ${file}: ${note}`);
      }
    }
  }

  console.log(`\n${changed} files changed. Then format, typecheck, and look at the pages.`);
}

// The real path: pnpm links the package into node_modules, and Node resolves the link in the URL alone.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
