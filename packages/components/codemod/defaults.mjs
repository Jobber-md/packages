#!/usr/bin/env node
/*
 * Moves an app to the kit's parts with no look of their own (README, "A look of your own"). A part
 * writes `data-variant`, `data-tone`, `data-size` and the like only when it is given one, so a
 * selector of the app's that picked a part by its default finds nothing, with no error anywhere. Run
 * it once, after the upgrade, over the app's sources:
 *
 *   node node_modules/@jobber-space/components/codemod/defaults.mjs src
 *
 * It rewrites what it can be sure of and lists what it leaves to a person:
 *
 * - a default in a selector on its part's slot allows for a part without the attribute, at the same
 *   weight: `[data-slot='card'][data-variant='outline']` is
 *   `[data-slot='card']:is(:not([data-variant]), [data-variant='outline'])`, in CSS (nested rules
 *   too) and in the strings of a script (a `querySelector`, a test, Tailwind's `[&_[data-slot=…]]:`);
 * - a slot or a mark that has another name now is written under it;
 * - `<ToggleGroup variant="separate">` of one choice is `deselectable`, which `separate` was.
 *
 * It lists a class of the app's under a default (`data-[size=md]:`) on a part of the kit, an `svg`
 * looked for in a part that draws its icon by CSS now, and `[data-slot='button']` inside a part whose
 * own buttons have slots of their own.
 */
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { files, tagAt } from './sources.mjs';

/** What a part wrote when it was given nothing, by slot: attributes without their `data-`. */
export const defaults = {
  alert: { tone: 'neutral' },
  'alert-dialog-action': { tone: 'primary', variant: 'solid' },
  'alert-dialog-cancel': { tone: 'neutral', variant: 'outline' },
  'alert-dialog-content': { size: 'md' },
  'audio-player': { size: 'full', variant: 'card' },
  'autocomplete-input': { size: 'md' },
  avatar: { size: 'md' },
  'avatar-group-count': { size: 'md' },
  'avatar-skeleton': { size: 'md' },
  badge: { size: 'sm', tone: 'neutral', variant: 'subtle' },
  'badge-skeleton': { size: 'sm' },
  button: { rounded: 'md', size: 'md', tone: 'primary', variant: 'solid' },
  'button-skeleton': { rounded: 'md', size: 'md' },
  calendar: { size: 'md' },
  'calendar-months': { size: 'md' },
  'calendar-skeleton': { size: 'md' },
  card: { align: 'start', size: 'md', variant: 'outline' },
  'card-title': { size: 'md' },
  carousel: { controls: 'below' },
  'chart-point-crosshair': { highlight: 'line' },
  'chip-group': { size: 'md', tone: 'primary', variant: 'outline' },
  'code-block': { tone: 'neutral' },
  'combobox-addon': { align: 'start' },
  'combobox-chips': { size: 'md' },
  'combobox-input': { size: 'md' },
  'command-trigger': { variant: 'raised' },
  'control-skeleton': { size: 'md' },
  'data-list': { orientation: 'vertical', size: 'md' },
  'date-input': { size: 'md' },
  'date-picker-group': { size: 'md' },
  'date-range-picker-button': { size: 'md' },
  'diagram-background': { variant: 'dots' },
  'diagram-edge': { variant: 'solid', weight: 'regular' },
  'diagram-edge-drawing': { tone: 'neutral' },
  'dialog-content': { size: 'md' },
  empty: { layout: 'centered', size: 'section', variant: 'plain' },
  field: { orientation: 'vertical' },
  'icon-tile': { radius: 'md', size: 'md', tone: 'neutral', variant: 'outline' },
  input: { size: 'md' },
  'input-group': { size: 'md', surface: 'page' },
  message: { align: 'start' },
  'message-bubble': { size: 'md', tone: 'neutral' },
  meter: { tone: 'primary' },
  'navigation-menu-link': { variant: 'default' },
  'navigation-menu-trigger': { variant: 'default' },
  'number-input-group': { size: 'md' },
  'password-input': { size: 'md' },
  'phone-input': { size: 'md' },
  progress: { tone: 'primary' },
  'progress-ring': { size: 'md', tone: 'primary' },
  radio: { variant: 'check' },
  'row-list': { variant: 'plain' },
  'segmented-control': { size: 'md' },
  'select-trigger': { size: 'md' },
  sidebar: { variant: 'floating' },
  'sidebar-inset': { variant: 'flush' },
  skeleton: { surface: 'page' },
  status: { size: 'md', tone: 'neutral' },
  'status-indicator': { placement: 'inline', size: 'md', tone: 'neutral' },
  table: { layout: 'table', size: 'md' },
  tabs: { size: 'md', variant: 'segmented' },
  'tabs-indicator': { variant: 'segmented' },
  'tabs-list': { variant: 'segmented' },
  'tabs-tab': { size: 'md', variant: 'segmented' },
  'text-editor-content': { size: 'md' },
  'text-link': { underline: 'always' },
  'text-skeleton': { size: 'sm' },
  'time-input': { size: 'md' },
  'toggle-group': { variant: 'segmented' },
};

/** Attribute selectors that name a part otherwise now: `[attribute]` or its value, and the slot. */
export const renamed = [
  [`data-slot`, 'phone-input-globe', 'phone-input-globe-icon'],
  [`data-slot`, 'phone-input-chevron', 'phone-input-chevron-icon'],
  [`data-action-bar-clear`, undefined, 'action-bar-clear'],
  [`data-editor-part`, 'media-tool', 'text-editor-media-tool'],
];

/** Parts that drew their icon as an `<svg>`, and the slot of what the CSS draws in its place. */
const iconOf = {
  'accordion-trigger': 'accordion-icon',
  'action-bar-clear': 'action-bar-clear-icon',
  'alert-close': 'alert-close-icon',
  'breadcrumb-separator': 'breadcrumb-separator-icon',
  'calendar-next': 'calendar-next-icon',
  'calendar-previous': 'calendar-previous-icon',
  'carousel-next': 'carousel-next-icon',
  'carousel-previous': 'carousel-previous-icon',
  'checkbox-indicator': 'checkbox-check',
  'combobox-clear': 'combobox-clear-icon',
  'combobox-trigger': 'combobox-trigger-icon',
  'date-picker-trigger': 'date-picker-trigger-icon',
  'dialog-close-button': 'dialog-close-icon',
  'number-input-decrement': 'number-input-decrement-icon',
  'number-input-increment': 'number-input-increment-icon',
  'pagination-next': 'pagination-next-icon',
  'pagination-previous': 'pagination-previous-icon',
  'password-input-toggle': 'password-input-toggle-icon',
  'popover-close-button': 'popover-close-icon',
  'scroll-area-scroll-to-end': 'scroll-area-scroll-to-end-icon',
  'select-clear': 'select-clear-icon',
  'select-icon': 'select-icon',
  'select-item-indicator': 'select-item-indicator-icon',
  'sidebar-trigger': 'sidebar-trigger-icon',
  'text-editor': 'text-editor-icon',
  'text-view-unavailable': 'text-view-unavailable-icon',
  'toast-close': 'toast-close-icon',
};

/** What holds buttons of the kit's own, which were `[data-slot='button']`. */
const buttonHolders =
  /^(action-bar|alert|audio-player|date-picker|date-range-picker|dialog|drawer|image-viewer|popover|sidebar|text-editor|tour)(-|$)/;

const slotPattern = /\[data-slot=\\?(['"]?)([\w-]+)\\?\1\]/;

/** Where the bracket at `open` closes, or the end. */
function closing(text, open) {
  const pairs = { '(': ')', '[': ']' };
  let depth = 0;

  for (let at = open; at < text.length; at += 1) {
    if (text[at] === text[open]) {
      depth += 1;
    } else if (text[at] === pairs[text[open]]) {
      depth -= 1;

      if (depth === 0) {
        return at;
      }
    }
  }

  return text.length;
}

/**
 * The simple selectors around `[data-slot=…]` at `index`, on the same element: from where they start
 * to where they end. A bracket that doesn't close isn't a selector's.
 */
function compoundAt(text, index) {
  let start = index;
  let end = index;

  // Before the slot: a tag, classes, other attributes.
  for (const before = /(?:\[[^[\]\s]+\]|[.#&]?[\w-]+|&)$/; ;) {
    const found = before.exec(text.slice(Math.max(0, start - 200), start));

    // `_` is Tailwind's space, and what stands before it another element.
    if (!found || found[0].includes('_')) {
      break;
    }

    start -= found[0].length;
  }

  for (;;) {
    if (text[end] === '[') {
      end = closing(text, end) + 1;
    } else {
      const simple = /^(?:::?[\w-]+|[.#][\w-]+)/.exec(text.slice(end, end + 200));

      if (!simple) {
        return { start, end: Math.min(end, text.length) };
      }

      end += simple[0].length;

      if (text[end] === '(') {
        end = closing(text, end) + 1;
      }
    }
  }
}

/** A compound of the part `slot`, its defaults allowing for a part without the attribute. */
function allow(compound, slot) {
  let out = compound;

  for (const [name, value] of Object.entries(defaults[slot] ?? {})) {
    const pattern = new RegExp(`\\[data-${name}=(\\\\?['"]?)${value}\\1\\]`, 'g');

    out = out.replace(pattern, (found, _quote, at) => {
      const before = out.slice(0, at);

      // Moved already, or about something inside the part.
      if (/:not\(\[data-[\w-]+\]\),\s*$/.test(before) || inside(before)) {
        return found;
      }

      // No space: in a class of Tailwind's a space would end it.
      return `:is(:not([data-${name}]),${found})`;
    });
  }

  return out;
}

/** Whether an open `:has(` holds what comes next: that is a descendant's. */
export function inside(before) {
  const at = before.lastIndexOf(':has(');

  return at >= 0 && closing(before, at + 4) >= before.length;
}

/** Every selector on a slot in a text, a stylesheet's or a script's string. */
function rewriteSlots(source) {
  let text = source;

  for (const [attribute, value, slot] of renamed) {
    text = text.replace(
      new RegExp(`\\[${attribute}${value ? `=(\\\\?['"]?)${value}\\1` : '()'}\\]`, 'g'),
      (_found, quote) => {
        const mark = quote || (value ? '' : "'");

        return `[data-slot=${mark}${slot}${mark}]`;
      },
    );
  }

  return editSlots(text, allow);
}

/** Every selector on a slot in a text, as `edit` writes its compound for that slot. */
export function editSlots(text, edit) {
  let out = '';
  let last = 0;

  for (const match of text.matchAll(new RegExp(slotPattern, 'g'))) {
    if (match.index < last) {
      continue;
    }

    const { start, end } = compoundAt(text, match.index);
    const from = Math.max(start, last);

    out += text.slice(last, from) + edit(text.slice(from, end), match[2]);
    last = end;
  }

  return out + text.slice(last);
}

/** The slot of a selector's last element, which `&` is in a rule nested in it. */
function subject(selector) {
  const lastPart =
    selector
      .trim()
      .split(/[\s>+~]+(?![^([]*[)\]])/)
      .at(-1) ?? '';

  return slotPattern.exec(lastPart)?.[2];
}

/** A stylesheet's nested rules, `&[data-variant='outline']` under the part's own, as `edit` writes them. */
export function editNested(source, edit) {
  const parents = [];
  let out = '';
  let from = 0;

  for (let at = 0; at < source.length; at += 1) {
    if (source.startsWith('/*', at)) {
      const end = source.indexOf('*/', at);

      at = end < 0 ? source.length : end + 1;
    } else if (source[at] === '"' || source[at] === "'") {
      const end = source.indexOf(source[at], at + 1);

      at = end < 0 ? source.length : end;
    } else if (source[at] === ';') {
      out += source.slice(from, at + 1);
      from = at + 1;
    } else if (source[at] === '}') {
      parents.pop();
      out += source.slice(from, at + 1);
      from = at + 1;
    } else if (source[at] === '{') {
      let prelude = source.slice(from, at);
      const own = prelude.replace(/\/\*[\s\S]*?\*\//g, '').trim();
      const parent = parents.at(-1);

      if (own.startsWith('@')) {
        parents.push(parent);
      } else {
        if (parent !== undefined) {
          prelude = prelude.replace(/&(?=[[:.])/g, '\0');

          for (let mark = prelude.indexOf('\0'); mark >= 0; mark = prelude.indexOf('\0')) {
            const { end } = compoundAt(prelude, mark + 1);

            prelude = `${prelude.slice(0, mark)}&${edit(prelude.slice(mark + 1, end), parent)}${prelude.slice(end)}`;
          }
        }

        // A list of parts names no single one; `&` stays the parent's inside `&:hover`.
        const slots = new Set(
          own.split(',').map((one) => (/^&(?![\s>+~])/.test(one.trim()) ? parent : subject(one))),
        );

        parents.push(slots.size === 1 ? [...slots][0] : undefined);
      }

      out += prelude + source[at];
      from = at + 1;
    }
  }

  return out + source.slice(from);
}

/** What a person should look at, in a stylesheet or a script. */
function notesOf(text) {
  const notes = new Set();

  for (const match of text.matchAll(new RegExp(slotPattern, 'g'))) {
    const slot = match[2];
    const { end } = compoundAt(text, match.index);
    const rest = text.slice(end, end + 200);
    const icon = iconOf[slot];

    if (icon && /^[\s_>]+svg(?![\w-])/.test(rest)) {
      notes.add(`an svg in ${slot}: the icon it draws itself is [data-slot='${icon}'] now, no svg`);
    }

    if (
      buttonHolders.test(slot) &&
      /^[\s_>]+(?:[\w-]*)\[data-slot=\\?['"]?button\\?['"]?\]/.test(rest)
    ) {
      notes.add(
        `a button in ${slot}: one the kit draws there has a slot of its own now (${slot.split('-')[0]}-…), a Button of the app's is still \`button\``,
      );
    }
  }

  return [...notes];
}

/** A stylesheet: its selectors moved, and what a person should look at. */
export function transformStyles(source) {
  const text = editNested(rewriteSlots(source), allow);

  return { text, notes: notesOf(text) };
}

/** `CardTitle` as its slot, `card-title`. */
const slotOf = (component) => component.replace(/(?<!^)([A-Z])/g, '-$1').toLowerCase();

/** A script: the selectors in its strings, a ToggleGroup, and the classes under a default. */
export function transformScript(source) {
  const notes = [];
  let text = rewriteSlots(source);

  if (!/from\s+['"]@jobber-space\/(components|editor|form)/.test(text)) {
    return { text, notes: notesOf(text) };
  }

  let out = '';
  let last = 0;

  for (const match of text.matchAll(/<([A-Z]\w*)(?=[\s/>])/g)) {
    const from = match.index + match[0].length;
    const { end, attributes } = tagAt(text, from);
    const tag = text.slice(from, end);
    const [, name] = match;

    if (
      name === 'ToggleGroup' &&
      /\svariant=\{?['"]separate['"]/.test(tag) &&
      !attributes.has('multiple') &&
      !attributes.has('deselectable')
    ) {
      out += `${text.slice(last, from)} deselectable`;
      last = from;
    }

    for (const [axis, value] of Object.entries(defaults[slotOf(name)] ?? {})) {
      if (new RegExp(`(?<![\\w-])data-\\[${axis}=['"]?${value}['"]?\\]:`).test(tag)) {
        notes.push(
          `data-[${axis}=${value}]: on ${name}: it writes no data-${axis} unless given one, so write the class bare, or give it ${axis}="${value}"`,
        );
      }
    }
  }

  text = out + text.slice(last);

  return { text, notes: [...notes, ...notesOf(text)] };
}

function main(dirs) {
  let changed = 0;

  if (dirs.length === 0) {
    console.error('Usage: node node_modules/@jobber-space/components/codemod/defaults.mjs <dir>…');
    process.exit(1);
  }

  for (const dir of dirs) {
    for (const file of files(dir)) {
      const source = readFileSync(file, 'utf8');
      const { text, notes } = file.endsWith('.css')
        ? transformStyles(source)
        : transformScript(source);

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
