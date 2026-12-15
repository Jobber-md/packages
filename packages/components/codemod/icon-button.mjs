#!/usr/bin/env node
/*
 * Moves an app off IconButton, which the kit removed: a Button with an `aria-label` and only an
 * icon inside is the icon button, square by its CSS. Run it once, after the upgrade, over the
 * app's sources:
 *
 *   node node_modules/@jobber-space/components/codemod/icon-button.mjs src
 *
 * It rewrites what it can be sure of and lists what it leaves to a person:
 *
 * - the names from `@jobber-space/components/icon-button` come from `/button`: `IconButton` is
 *   `Button`, `IconButtonSkeleton` `ButtonSkeleton`, `iconButtonVariants` `buttonVariants`, and
 *   their types Button's, in the file's own import of `/button` if it has one;
 * - `<IconButton>` is `<Button variant="ghost" tone="neutral">`: IconButton's defaults, which
 *   Button's (solid, primary) aren't, written first where they weren't set, so a spread after
 *   them still wins; `rounded`, `size` and the rest stay;
 * - `<IconButtonSkeleton>` is `<ButtonSkeleton square>`.
 *
 * It lists IconButton passed as a value (no tag to take the defaults), a re-export of the entry,
 * and the `icon-button` slot in a selector, whose icon buttons are `button` now, as every Button.
 */
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { files, importLine, importsOf } from './css.mjs';

const KIT = '@jobber-space/components';

/** IconButton's names and Button's that take their place. */
export const buttonNames = {
  IconButton: 'Button',
  IconButtonProps: 'ButtonProps',
  IconButtonVariant: 'ButtonVariant',
  IconButtonSkeleton: 'ButtonSkeleton',
  IconButtonSkeletonProps: 'ButtonSkeletonProps',
  iconButtonVariants: 'buttonVariants',
};

/** What a tag takes where it wasn't set: an attribute's name, and the attribute. */
const tagDefaults = {
  IconButton: [
    ['variant', 'variant="ghost"'],
    ['tone', 'tone="neutral"'],
  ],
  IconButtonSkeleton: [['square', 'square']],
};

const slotSelector = /data-slot\s*=\s*\\?['"]?icon-button(?![\w-])/;

/**
 * The end of a tag's attributes from just after its name: the index of its `>` or `/>`, past
 * braces and quotes, and the names of the attributes written outside braces.
 */
function tagAt(text, from) {
  const names = new Set();
  let depth = 0;
  let quote = '';

  for (let index = from; index < text.length; index += 1) {
    const char = text[index];

    if (quote) {
      if (char === quote && text[index - 1] !== '\\') {
        quote = '';
      }
    } else if (char === '"' || char === "'" || (char === '`' && depth > 0)) {
      quote = char;
    } else if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
    } else if (depth === 0 && (char === '>' || (char === '/' && text[index + 1] === '>'))) {
      return { end: index, names };
    } else if (depth === 0 && /[\s\n]/.test(text[index - 1] ?? '') && /[\w-]/.test(char)) {
      names.add(/^[\w-]+/.exec(text.slice(index))[0]);
    }
  }

  return { end: text.length, names };
}

/** A script moved: its new text, and what a person should look at. */
export function transformScript(source) {
  let text = source;
  const notes = [];
  const found = importsOf(text, `${KIT}/icon-button`);

  if (new RegExp(`export\\s[^;]*from\\s+['"]${KIT}/icon-button['"]`).test(text)) {
    notes.push(`a re-export of ${KIT}/icon-button: export Button's names from ${KIT}/button`);
  }

  if (slotSelector.test(text)) {
    notes.push("the `icon-button` slot is gone: an icon button's is `button`, as every Button's");
  }

  if (found.length === 0) {
    return { text, notes };
  }

  // A Button of the file's own from elsewhere keeps IconButton's name, as an alias.
  const ownButton = [...text.matchAll(/import\s[^;]*?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)].some(
    ([, names, from]) =>
      from !== `${KIT}/button` &&
      from !== `${KIT}/icon-button` &&
      names.split(',').some((name) => /(?:^|\s)Button$/.test(name.trim())),
  );

  // Each local name the file uses, and what it becomes.
  const locals = [];
  const moved = [];

  for (const { names } of found) {
    for (const { imported, local, typeOnly } of names) {
      const name = buttonNames[imported];

      if (!name) {
        notes.push(`${imported}: no longer in ${KIT}, and Button has nothing of that name`);
        continue;
      }

      const keep = local !== imported || (name === 'Button' && ownButton);

      locals.push({ imported, local, to: keep ? local : name });
      moved.push({ imported: name, local: keep ? local : name, typeOnly });
    }
  }

  // One import of `/button` for values and one for types, where the first of them stood.
  const own = importsOf(text, `${KIT}/button`);
  const all = [...own.flatMap(({ names }) => names), ...moved].filter(
    (name, index, list) =>
      list.findIndex(
        (other) =>
          other.imported === name.imported &&
          other.local === name.local &&
          other.typeOnly === name.typeOnly,
      ) === index,
  );
  const statements = [...own, ...found].toSorted(
    (a, b) => text.indexOf(a.text) - text.indexOf(b.text),
  );
  const first = statements[0].text;

  text = text.replace(first, '\0');

  for (const { text: statement } of statements.slice(1)) {
    text = text.replace(statement, '');
  }

  text = text.replace('\0', importLine(all, `${KIT}/button`));

  for (const { imported, local, to } of locals) {
    const defaults = tagDefaults[imported];

    if (defaults) {
      // Its tags: renamed, and given IconButton's defaults where they weren't set.
      const opening = new RegExp(`<${local}(?![\\w$.])`, 'g');
      let result = '';
      let last = 0;

      for (const match of text.matchAll(opening)) {
        const after = match.index + match[0].length;
        const { names } = tagAt(text, after);
        const missing = defaults
          .filter(([name]) => !names.has(name))
          .map(([, attribute]) => attribute);

        result += `${text.slice(last, match.index)}<${to}${missing.length > 0 ? ` ${missing.join(' ')}` : ''}`;
        last = after;
      }

      text = (result + text.slice(last)).replaceAll(`</${local}>`, `</${to}>`);

      // Left over, it is a value: `components={{ button: IconButton }}`, `const B = IconButton`.
      const value = new RegExp(`(?<![.\\w$'"</-])${local}(?![\\w$]|\\s*:(?!:))`, 'g');

      if (value.test(text)) {
        notes.push(
          `${local} as a value: it is ${to} now, which takes ${defaults.map(([, attribute]) => attribute).join(' ')} where it renders`,
        );
      }
    }

    // Its other uses, but a property (`x.name`) or an object's key (`name: …`).
    if (to !== local) {
      text = text.replace(new RegExp(`(?<![.\\w$'"-])${local}(?![\\w$]|\\s*:(?!:))`, 'g'), to);
    }
  }

  return { text, notes };
}

/** A stylesheet: nothing to rewrite, but a selector on the `icon-button` slot to look at. */
export function transformStyles(source) {
  return {
    text: source,
    notes: slotSelector.test(source)
      ? ["the `icon-button` slot is gone: an icon button's is `button`, as every Button's"]
      : [],
  };
}

function main(dirs) {
  let changed = 0;

  if (dirs.length === 0) {
    console.error(
      'Usage: node node_modules/@jobber-space/components/codemod/icon-button.mjs <dir>…',
    );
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
