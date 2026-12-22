/*
 * Writes src/theme/component-tokens.ts: every custom property an app may set on one component, read
 * from the components' own CSS, so the list can't promise a variable no rule reads. Run after a
 * change to one (`pnpm --filter @jobber-space/components component-tokens`);
 * test/component-tokens.test.mjs holds the file and the CSS the same.
 *
 * A public variable is one a rule reads with a fallback (`var(--button-height-md, …)`), whose name
 * is its component's and then what it sets, from the vocabulary below. What the kit or ui-sdk
 * writes itself (`--card-inner-radius`, `--toast-height`) is not one, nor is a private `--ui-*`.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = new URL('../src/', import.meta.url);

/**
 * What a variable may set: the last words of its name, before a state or a size. `size` is a square
 * part's side (a checkbox, a slider's thumb) or a line's thickness (its track). `padding` is the room at a part's
 * sides or all round it, `padding-block` the room over and under, where that is apart. `icon` is an icon's
 * colour, where it isn't the text's. A popup's `width` and `height` are how far it grows (a menu's
 * `width`, how narrow it may be).
 */
export const properties = [
  'height',
  'width',
  'size',
  'padding',
  'padding-block',
  'gap',
  'radius',
  'border-width',
  'icon-size',
  'icon',
  'font-size',
  'line-height',
  'font-weight',
  'bg',
  'text',
  'border',
  'placeholder',
  'shadow',
];

/** The states and the sizes a name may end with. */
export const suffixes = ['hover', 'pressed', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];

const name = new RegExp(`^([a-z][a-z-]*?)-(${properties.join('|')})(?:-(${suffixes.join('|')}))?$`);

/** What ui-sdk measures and writes on a part at run time, under a name that reads like one of these. */
const measured = ['toast-front-height'];

/** What a component reads from an app and hands on to its own children under the same name. */
const handedOn = ['sidebar-padding'];

const files = (folder, ending) =>
  readdirSync(new URL(`${folder}/`, src), { recursive: true })
    .map((file) => `${folder}/${file.replaceAll('\\', '/')}`)
    .filter((file) => file.endsWith(ending))
    .sort();

const read = (file) =>
  readFileSync(new URL(file, src), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ');

/** Every `var(--name, fallback)` of a value, the ones inside a fallback too. */
function* variables(css) {
  for (const { index } of css.matchAll(/var\( ?--/g)) {
    let depth = 0;
    let comma = -1;

    for (let at = index + 3; at < css.length; at += 1) {
      depth += { '(': 1, ')': -1 }[css[at]] ?? 0;

      if (css[at] === ',' && depth === 1 && comma < 0) {
        comma = at;
      }

      if (depth === 0) {
        const end = comma < 0 ? at : comma;

        yield {
          name: css.slice(css.indexOf('--', index) + 2, end).trim(),
          fallback: comma < 0 ? undefined : css.slice(comma + 1, at).trim(),
        };
        break;
      }
    }
  }
}

/** The tokens, in the order of their names: what each sets, and what it is when an app doesn't. */
export function componentTokens() {
  // A shared look is read where it is written, not in the copies scripts/looks.mjs makes of it.
  const styles = [
    ...files('styles/looks', '.css'),
    ...files('components', '.css').filter((file) => !file.endsWith('.look.css')),
    ...files('styles/shared', '.css'),
  ].map(read);
  const theme = ['styles/tokens.css', 'styles/themes/default.css', 'styles/tones.css'].map(read);
  const scripts = [...files('components', '.ts'), ...files('components', '.tsx')].map(read);

  const written = new Set([
    ...[...styles, ...theme].flatMap((css) =>
      [...css.matchAll(/(?<=[{;]\s*)--([\w-]+) ?:/g)].map(([, property]) => property),
    ),
    ...scripts.flatMap((code) =>
      [...code.matchAll(/['"`]--([\w-]+)['"`]/g)].map(([, property]) => property),
    ),
  ]);

  const isPublic = (property) =>
    name.test(property) &&
    !property.startsWith('ui-') &&
    !measured.includes(property) &&
    (!written.has(property) || handedOn.includes(property));

  /** Past a fallback that is a public variable itself, to the value the kit gives. */
  const last = (fallback) => {
    const [first] = variables(fallback);

    return first?.fallback !== undefined && isPublic(first.name) && fallback.startsWith('var(')
      ? last(first.fallback)
      : fallback;
  };

  const tokens = new Map();

  /** A private copy told by what it holds: `--ui-popup-item-text` is whatever --popup-item-text is. */
  const told = (value) => {
    const [first] = variables(value);

    if (!first?.name.startsWith('ui-') || !value.startsWith('var(')) {
      return [value];
    }

    return first.fallback === undefined
      ? [...(tokens.get(first.name.slice('ui-'.length)) ?? [value])]
      : [first.fallback];
  };

  for (const css of styles) {
    let lent = false;

    for (const { name: property, fallback } of variables(css)) {
      // Read as what another is where an app doesn't set it (a border its fill): the value behind it
      // there is the other's.
      const borrowed = lent;

      lent = false;

      if (fallback === undefined || !isPublic(property)) {
        continue;
      }

      const [next] = variables(fallback);

      lent =
        fallback.startsWith('var(') &&
        next?.fallback !== undefined &&
        isPublic(next.name) &&
        name.exec(next.name)[2] !== name.exec(property)[2];

      if (borrowed) {
        continue;
      }

      const defaults = tokens.get(property) ?? new Set();

      defaults.add(last(fallback).replace(/\( /g, '(').replace(/ \)/g, ')'));
      tokens.set(property, defaults);
    }
  }

  return [...tokens]
    .map(([property, defaults]) => ({
      name: property,
      component: name.exec(property)[1],
      defaults: [...new Set([...defaults].flatMap(told))],
    }))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
}

/** The module, as the kit ships it. */
export function componentTokensModule() {
  const quote = (text) => `'${text.replaceAll("'", "\\'")}'`;

  const tokens = componentTokens();
  const lines = tokens.map(
    (token) =>
      `  { name: ${quote(token.name)}, component: ${quote(token.component)}, defaults: [${token.defaults.map(quote).join(', ')}] },`,
  );

  return `/*
 * Written by scripts/component-tokens.mjs from the components' CSS, never by hand.
 */

/** A custom property an app may set for one component, on the page or on any element around it. */
export interface ComponentToken {
  /** Its name without dashes: \`button-height-md\`. */
  name: string;
  /** Whose it is, a variant or a part of it included: \`button\`, \`button-outline\`, \`card-title\`. */
  component: string;
  /**
   * What the component takes where an app sets nothing: one value, or several where it depends on
   * the size, the tone or the part that reads it.
   */
  defaults: readonly string[];
}

/** Every custom property an app may set on one component (README, "Component tokens"). */
export const componentTokens: readonly ComponentToken[] = [
${lines.join('\n')}
];

/** The name of one of them: what \`components\` of \`defineTheme\` takes. */
export type ComponentTokenName =
${tokens.map((token) => `  | '${token.name}'`).join('\n')};
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('theme/component-tokens.ts', src), componentTokensModule());
}
