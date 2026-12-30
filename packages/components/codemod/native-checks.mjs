#!/usr/bin/env node
/*
 * Moves an app to the native Checkbox, Switch and Radio: they are `<input>`s, which hold no children,
 * so CheckboxIndicator, RadioIndicator and SwitchThumb are gone. Run it once, after the upgrade, over
 * the app's sources:
 *
 *   node node_modules/@jobber-space/components/codemod/native-checks.mjs src
 *
 * It rewrites what it can be sure of and lists what it leaves to a person:
 *
 * - `<Checkbox …><CheckboxIndicator /></Checkbox>` is `<Checkbox … />`, and so for a Radio with its
 *   RadioIndicator and a Switch with its SwitchThumb; the names nothing uses any more leave the import;
 * - it lists other children, an indicator used some other way, and in the CSS and the tests a selector
 *   on a slot that is gone, on the role an input doesn't write, or on `aria-checked`.
 *
 * What it can't do is draw them: the tick, the dot and the thumb are the app's CSS (README, "Moving to
 * native checkboxes, switches and radios").
 */
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { files, importLine, importsOf, tagAt } from './sources.mjs';

const KIT = '@jobber-space/components';

/** Each control, its entry, and the part it held. */
const controls = [
  { name: 'Checkbox', entry: 'checkbox', part: 'CheckboxIndicator' },
  { name: 'Radio', entry: 'radio', part: 'RadioIndicator' },
  { name: 'Switch', entry: 'switch', part: 'SwitchThumb' },
];

const goneSlot =
  /data-slot\s*=\s*\\?['"]?(checkbox-indicator|checkbox-check|checkbox-dash|radio-indicator|switch-thumb)(?![\w-])/g;

/** An attribute selector alone: `role="checkbox"` in JSX is an element's own. */
const roleSelector = /\[role\s*=\s*\\?['"]?(checkbox|radio|switch)\\?['"]?\]/g;

const checkedSelector =
  /data-slot\s*=\s*\\?['"]?(checkbox|radio|switch)\\?['"]?\][^\s,{]*\[aria-checked/;

function selectorNotes(source) {
  const slots = new Set([...source.matchAll(goneSlot)].map(([, slot]) => slot));
  const roles = new Set([...source.matchAll(roleSelector)].map(([, role]) => role));

  return [
    ...[...slots].map(
      (slot) => `the \`${slot}\` slot is gone: draw it as the input's \`::before\`, by its state`,
    ),
    ...[...roles].map((role) =>
      role === 'switch'
        ? '`[role=switch]`: it is an `<input>` now, no longer a `<button>`'
        : `\`[role=${role}]\`: the kit's is an \`<input type="${role}">\` with no \`role\`: use \`[data-slot='${role}']\``,
    ),
    ...(checkedSelector.test(source)
      ? ['`[aria-checked]`: an input writes none: use `data-checked` or `data-indeterminate`']
      : []),
  ];
}

/** Closes each `<name …>` that holds only its `<part />`, and says whether other children are left. */
function closeTags(source, name, part) {
  const onlyPart = part && new RegExp(`^\\s*<${part}\\s*/>\\s*</${name}\\s*>`);
  let text = '';
  let last = 0;
  let left = false;

  for (const match of source.matchAll(new RegExp(`<${name}(?![\\w$.-])`, 'g'))) {
    const { end } = tagAt(source, match.index + match[0].length);

    if (source[end] !== '>') {
      continue;
    }

    const after = source.slice(end + 1);
    const held = onlyPart && onlyPart.exec(after);
    const empty = held ?? new RegExp(`^\\s*</${name}\\s*>`).exec(after);

    if (empty) {
      text += `${source.slice(last, end).trimEnd()} />`;
      last = end + 1 + empty[0].length;
    } else {
      left = true;
    }
  }

  return { text: text + source.slice(last), left };
}

/** A script moved: its new text, and what a person should look at. */
export function transformScript(source) {
  let text = source;
  const notes = selectorNotes(source);

  for (const { name, entry, part } of controls) {
    const from = `${KIT}/${entry}`;
    const names = importsOf(text, from).flatMap((found) => found.names);
    const localOf = (imported) =>
      names.find((given) => given.imported === imported && !given.typeOnly)?.local;
    const control = localOf(name);
    const held = localOf(part);

    if (control) {
      const closed = closeTags(text, control, held);

      ({ text } = closed);

      if (closed.left) {
        notes.push(
          `children in a ${control}: it is an \`<input>\`, which holds none. Put them beside it, in a \`<label>\` around the two`,
        );
      }
    }

    for (const { text: statement, names: given } of importsOf(text, from)) {
      const rest = text.replace(statement, '');

      const kept = given.filter(({ imported, local }) => {
        const gone = imported === part || imported === `${part}Props`;

        if (!gone) {
          return true;
        }

        const used = new RegExp(`(?<![.\\w$'"-])${local.replaceAll('$', '\\$')}(?![\\w$])`).test(
          rest,
        );

        if (used) {
          notes.push(`${local}: gone, ${name} is an \`<input>\` drawn by the app's CSS`);
        }

        return used;
      });

      if (kept.length < given.length) {
        text = text.replace(statement, () => importLine(kept, from));
      }
    }
  }

  return { text, notes };
}

/** A stylesheet: nothing to rewrite, but the selectors that find nothing now to look at. */
export function transformStyles(source) {
  return { text: source, notes: selectorNotes(source) };
}

function main(dirs) {
  let changed = 0;

  if (dirs.length === 0) {
    console.error(
      'Usage: node node_modules/@jobber-space/components/codemod/native-checks.mjs <dir>…',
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

  console.log(
    `\n${changed} files changed. Then format, typecheck, draw the three in the CSS, and look at the pages.`,
  );
}

// The real path: pnpm links the package into node_modules, and Node resolves the link in the URL alone.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
