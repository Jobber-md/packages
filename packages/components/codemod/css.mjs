#!/usr/bin/env node
/*
 * Moves an app to the kit's looks in CSS (docs/css-proposal.md, step 6). Run it once, after the
 * upgrade, over the app's sources:
 *
 *   node node_modules/@jobber-space/components/codemod/css.mjs src [--cn=#/lib/cn]
 *
 * It rewrites what it can be sure of and lists what it leaves to a person:
 *
 * - `cn`, `mergeClass` and `ClassName` from `@jobber-space/components/utils` come from the app's
 *   own module (`--cn`, `#/lib/cn` unless given), `tv` and `VariantProps` from
 *   `tailwind-variants/lite`, the build the kit's `tv` was: the full one merges classes by
 *   tailwind-merge, which doesn't know the kit's tokens;
 * - a name from `@jobber-space/components/recipes` becomes its utility's class, as a string
 *   (`popupSurface` → `'popup-surface'`);
 * - `appearance` becomes `variant` on Badge, Card, Radio, Empty, AudioPlayer and RowList; their
 *   `…Appearance` types become `…Variant`;
 * - `data-appearance` becomes `data-variant` where it is the kit's: in a selector on the slot of
 *   Radio or RowList, the two parts that wrote it, and in their own `className`;
 * - in CSS, `@jobber-space/components/theme.css` becomes `tailwind.css`, and an `@source` into the
 *   kit goes.
 *
 * What it lists breaks with no type error: any other `data-appearance`, which may be the app's own;
 * a shared look under a variant (`max-md:scroll-fade-x`); a theme variable under its old Tailwind
 * name (`var(--background-color-surface)`); a colour utility on a part whose states change that
 * colour; SidebarBrand's mark, which no longer stretches a child with a size of its own.
 */
import { readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { themeKeys } from '../dist/styles/tokens.js';

/** A recipe's name and the `@utility` that took its place. */
export const recipeUtilities = {
  anchoredMotion: 'anchored-motion',
  anchoredOutOfFlow: 'anchored-out-of-flow',
  backdrop: 'backdrop',
  controlText: 'control-text',
  inPlacePopup: 'in-place-popup',
  listGroupLabel: 'list-group-label',
  listItem: 'list-row',
  listSeparator: 'list-separator',
  modalMotion: 'modal-motion',
  popupArrow: 'popup-arrow',
  popupArrowBorder: 'popup-arrow-border',
  popupSurface: 'popup-surface',
  pressable: 'pressable',
};

/** The components whose `appearance` is now `variant`, by entry. */
const renamedAxis = {
  'audio-player': 'AudioPlayer',
  badge: 'Badge',
  card: 'Card',
  empty: 'Empty',
  radio: 'Radio',
  'row-list': 'RowList',
};

/** The slots that wrote `data-appearance`, by component: the others never put it on the element. */
const appearanceSlots = { Radio: 'radio', RowList: 'row-list' };

/**
 * The shared looks (src/styles/shared/) that are plain classes, so a variant before one draws
 * nothing. `container` and `sidebar-glide` are utilities too (bridge.css) and take one, and so does
 * `scrollbar-none`, which Tailwind has under the same name.
 */
export const sharedLooks = [
  'anchored-motion',
  'anchored-out-of-flow',
  'backdrop',
  'control',
  'control-group',
  'control-group-button',
  'control-group-edge',
  'control-group-input',
  'control-text',
  'dialog-frame',
  'focus-ring',
  'in-place-popup',
  'list-group-label',
  'list-row',
  'list-separator',
  'modal-motion',
  'modal-width-lg',
  'modal-width-md',
  'modal-width-sm',
  'modal-width-xl',
  'nested-dialog-motion',
  'overlay-addon',
  'overlay-button',
  'overlay-clear',
  'overlay-group',
  'overlay-input',
  'overlay-trigger',
  'pending-dim',
  'popup-arrow',
  'popup-arrow-border',
  'popup-body',
  'popup-body-viewport',
  'popup-close',
  'popup-description',
  'popup-footer',
  'popup-header',
  'popup-surface',
  'popup-title',
  'pressable',
  'prose-article',
  'scroll-fade-x',
  'scroll-fade-y',
  'scrollbar-hover',
  'scrollbar-stable',
  'sheet-presentation',
  'sidebar-fade',
  'tap-target',
];

/**
 * The parts whose hover, press or chosen state changes a colour of their own element, and which:
 * a bare utility of that kind, a layer above, now holds in every state.
 */
export const statefulColors = {
  BreadcrumbLink: ['text'],
  Button: ['bg', 'text'],
  Checkbox: ['bg', 'border'],
  Chip: ['bg', 'border', 'text'],
  ChoiceCard: ['bg', 'border'],
  CommandTrigger: ['border', 'text'],
  Input: ['border'],
  InputGroup: ['border'],
  MenuItem: ['bg'],
  NavigationMenuLink: ['bg', 'text'],
  NavigationMenuTrigger: ['bg', 'text'],
  PaginationLink: ['bg'],
  Radio: ['bg', 'border', 'text'],
  SegmentedControlItem: ['text'],
  SelectItem: ['bg'],
  SelectTrigger: ['border'],
  SidebarMenuButton: ['bg'],
  Switch: ['bg'],
  TableRow: ['bg'],
  TabsTab: ['text'],
  Textarea: ['border'],
  Toggle: ['bg', 'text'],
  ToolbarButton: ['bg', 'text'],
};

const KIT = '@jobber-space/components';

/** The theme's variables Tailwind had under a name of its own: that name, and the kit's. */
const renamedVariables = new Map(themeKeys.filter(([key, token]) => key !== token));

/** The theme's colours a utility takes (`surface` of `bg-surface`), by the utility. */
const colorNames = Object.fromEntries(
  Object.entries({ bg: 'background-color-', border: 'border-color-', text: 'text-color-' }).map(
    ([utility, namespace]) => [
      utility,
      new Set(
        themeKeys
          .filter(([key]) => key.startsWith(namespace))
          .map(([key]) => key.slice(namespace.length)),
      ),
    ],
  ),
);

/** `import { a, type B, c as d } from '<entry>';` and `import type { … } from …`. */
export function importsOf(source, entry) {
  const pattern = new RegExp(
    `import\\s+(type\\s+)?\\{([^}]*)\\}\\s+from\\s+['"]${entry.replaceAll('/', '\\/')}['"];?\\n?`,
    'g',
  );

  return [...source.matchAll(pattern)].map((match) => ({
    text: match[0],
    names: match[2]
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const typeOnly = Boolean(match[1]) || part.startsWith('type ');
        const [imported, local = imported] = part.replace(/^type\s+/, '').split(/\s+as\s+/);

        return { imported, local, typeOnly };
      }),
  }));
}

function specifiers(names) {
  return names.map(({ imported, local }) =>
    imported === local ? imported : `${imported} as ${local}`,
  );
}

export function importLine(names, from) {
  const list = specifiers;
  const values = names.filter((name) => !name.typeOnly);
  const types = names.filter((name) => name.typeOnly);
  let lines = '';

  if (values.length > 0) {
    lines += `import { ${list(values).join(', ')} } from '${from}';\n`;
  }

  if (types.length > 0) {
    lines += `import type { ${list(types).join(', ')} } from '${from}';\n`;
  }

  return lines;
}

/**
 * A tag's attributes from just after its name: the index of its `>` or `/>`, past braces, quotes
 * and comments, and where each attribute written outside braces stands, its value included.
 */
export function tagAt(text, from) {
  const attributes = new Map();
  let depth = 0;
  let quote = '';
  let last;

  const finish = (end) => {
    if (last) {
      last.to = end;
    }

    return { end, attributes };
  };

  for (let index = from; index < text.length; index += 1) {
    const char = text[index];

    if (quote) {
      if (char === quote && text[index - 1] !== '\\') {
        quote = '';
      }
    } else if (char === '/' && (text[index + 1] === '*' || text[index + 1] === '/')) {
      // An apostrophe in a comment opens no string.
      const end =
        text[index + 1] === '*' ? text.indexOf('*/', index + 2) + 1 : text.indexOf('\n', index);

      if (end <= 0) {
        break;
      }

      index = end;
    } else if (char === '"' || char === "'" || (char === '`' && depth > 0)) {
      quote = char;
    } else if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
    } else if (depth === 0 && (char === '>' || (char === '/' && text[index + 1] === '>'))) {
      return finish(index);
    } else if (depth === 0 && /\s/.test(text[index - 1] ?? '') && /[\w-]/.test(char)) {
      finish(index);
      last = { from: index, to: index };
      attributes.set(/^[\w-]+/.exec(text.slice(index))[0], last);
    }
  }

  return finish(text.length);
}

/** The attributes of each `<local>` tag, one that never closes left out. */
function tagsOf(text, local) {
  return [...text.matchAll(new RegExp(`<${local}(?![\\w$.-])`, 'g'))]
    .map((match) => tagAt(text, match.index + match[0].length))
    .filter(({ end }) => end < text.length)
    .map(({ attributes }) => attributes);
}

/** `data-appearance` is `data-variant` in a selector on a slot that wrote it: `[data-slot='radio'][…]`. */
function renameSelectors(text) {
  const slot = new RegExp(
    `\\[data-slot=\\\\?['"]?(?:${Object.values(appearanceSlots).join('|')})\\W`,
  );

  return text.replace(/(?:\[[^[\]]*\])+/g, (compound) =>
    slot.test(compound) ? compound.replaceAll('[data-appearance', '[data-variant') : compound,
  );
}

/**
 * The same on Radio's and RowList's own `className`: `data-[appearance=tile]:p-2`. Not under
 * `group-`, `has-` or `*:`, which read another element's.
 */
function renameInClassName(text, local) {
  let result = text;

  for (const { from, to } of tagsOf(text, local)
    .map((attributes) => attributes.get('className'))
    .filter(Boolean)
    .toReversed()) {
    const value = text
      .slice(from, to)
      .replace(/(?<![\w-]|\*:)data-\[appearance=/g, 'data-[variant=');

    result = result.slice(0, from) + value + result.slice(to);
  }

  return result;
}

/** What a person looks at in a script and in a stylesheet alike. */
function commonNotes(text) {
  const notes = [];

  if (/data-appearance|data-\[appearance/.test(text)) {
    notes.push(
      "a `data-appearance` is left: Radio's and RowList's is `data-variant` now, an app's own stays",
    );
  }

  // Not where the name is declared or set, nor in `theme(…)`, which Tailwind still resolves.
  const used = [
    ...new Set(
      [...text.matchAll(/(?<![\w-]|theme\()--([a-z][\w-]*)(?!['"]?\s*:)(?![\w-])/g)].map(
        ([, name]) => name,
      ),
    ),
  ].filter((name) => renamedVariables.has(name));

  if (used.length > 0) {
    notes.push(
      `${used.map((name) => `\`--${name}\` is \`--${renamedVariables.get(name)}\``).join(', ')} now: the old name is Tailwind's alone and no variable of the page`,
    );
  }

  return notes;
}

/** A shared look under a variant: the class isn't Tailwind's any more, so nothing is drawn. */
function sharedLookNotes(text) {
  const pattern = new RegExp(
    `(?<=[\\s'"\`])(?:(?:\\[[^\\]\\s]*\\]|[^\\s'"\`:[\\]])+:)+(?:${sharedLooks.join('|')})(?=[\\s'"\`])`,
    'g',
  );
  const found = [...new Set([...text.matchAll(pattern)].map(([name]) => name))];

  return found.length > 0
    ? [
        `${found.map((name) => `\`${name}\``).join(', ')}: a shared look is a plain class now and takes no variant, so this draws nothing (README, "Moving to the CSS looks")`,
      ]
    : [];
}

/** The bare colour utilities in a piece of code, of the kinds given: `bg-surface`, `border-[#ccc]`. */
function colorUtilities(code, kinds) {
  return [...code.matchAll(/(?<=[\s'"`])(bg|border|text)-([^\s'"`:]+)(?=[\s'"`])/g)]
    .filter(
      ([, kind, value]) =>
        kinds.includes(kind) &&
        (colorNames[kind].has(value.replace(/\/\d+$/, '')) ||
          /^(?:transparent|current|inherit|\[(?:#|color:|var\(--(?:bg|border|surface|text)))/.test(
            value,
          ) ||
          /^\(--(?:bg|border|surface|text)/.test(value)),
    )
    .map(([name]) => name);
}

/** What an app's classes on the kit's parts do now that they win in every state. */
function partNotes(text) {
  const notes = new Set();
  // `importsOf` takes a pattern: every component's entry.
  const names = importsOf(text, `${KIT}/[\\w-]+`).flatMap((found) => found.names);

  for (const { imported, local, typeOnly } of names) {
    if (typeOnly) {
      continue;
    }

    for (const attributes of tagsOf(text, local)) {
      const valueOf = (name) => {
        const found = attributes.get(name);

        return found ? text.slice(found.from, found.to) : '';
      };

      if (imported === 'SidebarBrand') {
        const frame = colorUtilities(valueOf('className'), ['border']);

        if (frame.length > 0) {
          notes.add(
            `\`${frame.join(' ')}\` on SidebarBrand: its frame stays in the icon strip now, unless \`sidebar-collapsed:border-transparent\` is beside it`,
          );
        }

        if (attributes.has('mark') && !/(?<![\w:-])size-full(?![\w-])/.test(valueOf('mark'))) {
          notes.add(
            "SidebarBrand's `mark`: a child with a size of its own (`size-8`) keeps it now, the part no longer stretches it: give it `size-full`",
          );
        }
      }

      // A Button's label changes its colour only as a ghost.
      const kinds = (statefulColors[imported] ?? []).filter(
        (kind) => imported !== 'Button' || kind !== 'text' || valueOf('variant').includes('ghost'),
      );
      const colors = colorUtilities(valueOf('className'), kinds);

      if (colors.length > 0) {
        notes.add(
          `\`${colors.join(' ')}\` on ${imported}: it wins in every state now, so the part's own hover, pressed or chosen colour is gone: drop it, or write the states beside it`,
        );
      }
    }
  }

  return [...notes];
}

/** A script moved: its new text, and what a person should look at. */
export function transformScript(source, { cn = '#/lib/cn' } = {}) {
  let text = source;
  const notes = [];

  for (const found of importsOf(text, `${KIT}/utils`)) {
    const toCn = found.names.filter((name) =>
      ['cn', 'mergeClass', 'ClassName'].includes(name.imported),
    );
    const toTv = found.names.filter((name) => ['tv', 'VariantProps'].includes(name.imported));
    const other = found.names.filter((name) => !toCn.includes(name) && !toTv.includes(name));

    text = text.replace(
      found.text,
      importLine(toCn, cn) + importLine(toTv, 'tailwind-variants/lite'),
    );

    if (toCn.some((name) => name.imported !== 'cn')) {
      notes.push(`mergeClass and ClassName now come from ${cn}: write them there`);
    }

    if (other.length > 0) {
      notes.push(`${other.map((name) => name.imported).join(', ')}: no longer in ${KIT}/utils`);
    }
  }

  for (const found of importsOf(text, `${KIT}/recipes`)) {
    text = text.replace(found.text, '');

    for (const { imported, local } of found.names) {
      const utility = recipeUtilities[imported];

      if (!utility) {
        notes.push(`${imported}: no utility took its place`);
        continue;
      }

      // The name where it is a value: not a property (`x.name`) or an object's key (`name: …`).
      text = text.replace(
        new RegExp(`(?<![.\\w$'"-])${local}(?![\\w$]|\\s*:(?!:))`, 'g'),
        `'${utility}'`,
      );
    }

    notes.push('recipes became utility classes: check the joins read well');
  }

  for (const [entry, component] of Object.entries(renamedAxis)) {
    for (const found of importsOf(text, `${KIT}/${entry}`)) {
      for (const { imported, local } of found.names) {
        if (imported === component) {
          // The attribute on the component's own tags, however its other props are laid out.
          text = text.replace(
            new RegExp(`(<${local}\\b(?:[^<>{}]|=>|\\{[^{}]*\\})*?\\s)appearance=`, 'g'),
            '$1variant=',
          );
        }

        if (imported === component && appearanceSlots[component]) {
          text = renameInClassName(text, local);
        }

        if (imported === `${component}Appearance`) {
          text = text.replace(new RegExp(`\\b${imported}\\b`, 'g'), `${component}Variant`);
        }
      }
    }
  }

  text = renameSelectors(text);

  if (/(?<![\w[-])appearance\s*[=:]/.test(text) && text.includes(KIT)) {
    notes.push("an `appearance` is left: if it is a kit component's, it is `variant` now");
  }

  notes.push(...commonNotes(text), ...sharedLookNotes(text), ...partNotes(text));

  return { text, notes };
}

/** A stylesheet moved: the kit's one entry, and no `@source` into it. */
export function transformStyles(source) {
  const text = renameSelectors(
    source
      .replaceAll(`${KIT}/theme.css`, `${KIT}/tailwind.css`)
      .replace(/^[ \t]*@source[^;\n]*@jobber-space\/components[^;\n]*;[ \t]*\n/gm, ''),
  );

  return { text, notes: commonNotes(text) };
}

/** The scripts and stylesheets under `dir`, without dependencies and builds. */
export function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', '.next', 'dist', '.git'].includes(name)) {
      continue;
    }

    const path = join(dir, name);

    if (statSync(path).isDirectory()) {
      yield* files(path);
    } else if (/\.(m?[jt]sx?|css)$/.test(name)) {
      yield path;
    }
  }
}

function main(args) {
  const cn = args.find((arg) => arg.startsWith('--cn='))?.slice(5);
  const dirs = args.filter((arg) => !arg.startsWith('--'));
  let changed = 0;

  if (dirs.length === 0) {
    console.error(
      'Usage: node node_modules/@jobber-space/components/codemod/css.mjs <dir>… [--cn=#/lib/cn]',
    );
    process.exit(1);
  }

  for (const dir of dirs) {
    for (const file of files(dir)) {
      const source = readFileSync(file, 'utf8');
      const { text, notes } = file.endsWith('.css')
        ? transformStyles(source)
        : transformScript(source, cn ? { cn } : {});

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

  console.log(`\n${changed} files changed. Then:
- write ${cn ?? '#/lib/cn'}: \`cn\` over the app's CSS (the components' README, "Classes in an app");
- add \`tailwind-variants\` if the app uses \`tv\`, and import it from \`tailwind-variants/lite\`;
- go through the "check" lines: what they name breaks with no type error;
- format, typecheck, and look at the pages, also under the pointer and with the sidebar folded.`);
}

// The real path: pnpm links the package into node_modules, and Node resolves the link in the URL alone.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
