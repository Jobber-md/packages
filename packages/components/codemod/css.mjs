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
 *   own module (`--cn`, `#/lib/cn` unless given), `tv` and `VariantProps` from `tailwind-variants`;
 * - a name from `@jobber-space/components/recipes` becomes its utility's class, as a string
 *   (`popupSurface` → `'popup-surface'`);
 * - `appearance` becomes `variant` on Badge, Card, Radio, Empty, AudioPlayer and RowList, and in
 *   `data-appearance`; their `…Appearance` types become `…Variant`;
 * - in CSS, `@jobber-space/components/theme.css` becomes `tailwind.css`, and an `@source` into the
 *   kit goes.
 */
import { readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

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

const KIT = '@jobber-space/components';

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

    text = text.replace(found.text, importLine(toCn, cn) + importLine(toTv, 'tailwind-variants'));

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

        if (imported === `${component}Appearance`) {
          text = text.replace(new RegExp(`\\b${imported}\\b`, 'g'), `${component}Variant`);
        }
      }
    }
  }

  text = text
    .replaceAll('data-appearance', 'data-variant')
    .replaceAll('data-[appearance=', 'data-[variant=');

  if (/\bappearance\s*[=:]/.test(text) && text.includes(KIT)) {
    notes.push("an `appearance` is left: if it is a kit component's, it is `variant` now");
  }

  return { text, notes };
}

/** A stylesheet moved: the kit's one entry, and no `@source` into it. */
export function transformStyles(source) {
  const text = source
    .replaceAll(`${KIT}/theme.css`, `${KIT}/tailwind.css`)
    .replace(/^[ \t]*@source[^;\n]*@jobber-space\/components[^;\n]*;[ \t]*\n/gm, '')
    .replaceAll('data-appearance', 'data-variant')
    .replaceAll('data-[appearance=', 'data-[variant=');

  return { text, notes: [] };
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
- add \`tailwind-variants\` if the app uses \`tv\`;
- format, typecheck, and look at the pages.`);
}

// The real path: pnpm links the package into node_modules, and Node resolves the link in the URL alone.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
