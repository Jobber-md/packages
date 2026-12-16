/*
 * An app's theme (`theme.config.ts`, `defineTheme`) as the files its CSS imports: what
 * `jobber-theme` (./jobber-theme.mjs) writes. It reads the kit's build.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { inputs, themeKeys } from '../dist/styles/tokens.js';
import { appThemeToCss } from '../dist/theme/app-theme-to-css.js';
import { isPlain } from '../dist/theme/define-theme.js';
import { componentTokens, defineTheme } from '../dist/theme/index.js';
import { resolveTheme } from '../dist/theme/resolve-theme.js';
import { scaleTokens } from '../dist/theme/scale-tokens.js';
import { sizeFamilies } from '../dist/theme/size-families.js';
import { cnConfigModule } from './class-groups.mjs';

const configNames = ['theme.config.ts', 'theme.config.mts', 'theme.config.js', 'theme.config.mjs'];

/** Every name the kit has: its custom properties and its keys in Tailwind's theme. */
const scaleNames = new Set(scaleTokens);

const componentNames = new Set(componentTokens.map(({ name }) => name));

const kitNames = new Set([
  ...themeKeys.flat(),
  ...inputs,
  ...scaleNames,
  ...componentNames,
  ...resolveTheme({ mode: 'advanced' }).values.keys(),
]);

/*
 * A width in a query (`@columns:`, `wide:`) can't read a custom property, so these two namespaces'
 * keys hold the value itself.
 */
const queried = /^(?:breakpoint|container)-/;

/** Where a name of the kit's is set, for one given as the app's own. */
function ownPlace(name) {
  if (scaleNames.has(name)) {
    return 'set it in scales';
  }

  return componentNames.has(name) ? 'set it in components' : 'take another';
}

/**
 * The names `defineTheme` leaves to this command, since checking them takes the kit's whole lists,
 * which an app that imports its config would carry: an unknown one would set nothing, in silence.
 */
function checkNames({ scales = {}, components = {}, sizes = {}, tokens = {} }) {
  const problems = [
    ...Object.keys(scales)
      .filter((name) => !scaleNames.has(name))
      .map((name) => `scales.${name}: not a step of the kit's scales`),
    ...Object.keys(components)
      .filter((name) => !componentNames.has(name))
      .map((name) => `components.${name}: not a component's variable`),
    ...Object.entries(sizes).flatMap(([family, own]) => {
      const properties = new Set(sizeFamilies[family].properties);
      const listed = [...properties].join(', ');

      return Object.entries(own).flatMap(([size, values]) =>
        Object.keys(values)
          .filter((name) => !properties.has(name) && !componentNames.has(name))
          .map(
            (name) =>
              `sizes.${family}.${size}.${name}: not one of ${listed}, nor a component's variable`,
          ),
      );
    }),
    ...Object.keys(tokens)
      .filter((name) => kitNames.has(name))
      .map((name) => `tokens.${name}: the kit's own name, ${ownPlace(name)}`),
  ];

  if (problems.length > 0) {
    throw new Error(problems.join('; '));
  }
}

/** The app's tones and sizes as the types its `tone` and `size` props take. */
function typesModule({ tones = {}, sizes = {} }) {
  const keys = {
    tone: Object.keys(tones),
    ...Object.fromEntries(
      Object.entries(sizes).map(([family, own]) => [`${family}Size`, Object.keys(own)]),
    ),
  };
  const lines = Object.entries(keys)
    .filter(([, names]) => names.length > 0)
    .map(([key, names]) => `    ${key}: ${names.map((name) => `'${name}'`).join(' | ')};`);

  return `/*
 * The app's own tones and sizes, for the types of \`tone\` and \`size\`: written by \`jobber-theme\`
 * from the app's theme.config, never edited. Named in the \`include\` of the app's tsconfig.
 */
${
  lines.length === 0
    ? 'export {};\n'
    : `import '@jobber-space/components/theme';

declare module '@jobber-space/components/theme' {
  interface ThemeExtensions {
${lines.join('\n')}
  }
}
`
}`;
}

/** The files' texts, by name, for a theme `defineTheme` returned. */
export function themeFiles(theme) {
  checkNames(theme);

  const names = Object.keys(theme.tokens ?? {});
  const css = appThemeToCss(theme);
  const { values } = resolveTheme({ mode: 'advanced' }, theme);

  const keys = names.map((name) => {
    if (!queried.test(name)) {
      return `  --${name}: var(--${name});`;
    }

    const value = values.get(name);

    if (typeof value !== 'string' || value.includes('var(')) {
      throw new Error(
        `tokens.${name}: a width that queries read is a plain length, such as '50rem'`,
      );
    }

    return `  --${name}: ${value};`;
  });

  return {
    'theme.css': `/*
 * The app's theme over the kit's: written by \`jobber-theme\` from the app's theme.config, never
 * edited. Imported after the kit's stylesheet, in the same layer: it wins by coming later, and a
 * tenant's theme (\`themeToCss\`), outside layers, wins over both. The app's own sizes are outside
 * layers too, above the components' layer, where the kit's are.
 */
${css === '' ? '' : `${css}\n`}`,
    'tailwind.css': `/*
 * theme.css for an app on Tailwind, with a key in Tailwind's theme for each of the app's own
 * tokens: written by \`jobber-theme\`, never edited. Imported after the kit's tailwind.css.
 */
@import './theme.css';
${keys.length === 0 ? '' : `\n@theme inline reference {\n${keys.join('\n')}\n}\n`}`,
    'cn.config.mjs': cnConfigModule(
      `/*
 * For \`cn build --config\`: the kit's size namespaces and the app's own. Written by
 * \`jobber-theme\`, never edited.
 */`,
      [...themeKeys.map(([key]) => key), ...names],
    ),
    'theme.d.ts': typesModule(theme),
  };
}

/** The config's path: the one given, or the first of the usual names in the folder. */
function configPath(root, config) {
  const candidates = config === undefined ? configNames : [config];
  const found = candidates.map((name) => path.resolve(root, name)).find((file) => existsSync(file));

  if (found === undefined) {
    throw new Error(`no ${candidates[0]} in ${root}`);
  }

  return found;
}

/**
 * Writes an app's files where they differ, and gives the names of those that did. With `check` it
 * writes nothing.
 */
export async function writeTheme({ root = process.cwd(), config, out = '.theme', check = false }) {
  const module = await import(pathToFileURL(configPath(root, config)).href);
  // A config may read its theme from somewhere first, and export the promise of it.
  const theme = await module.default;

  // A function or a module without a default would otherwise pass for a theme that sets nothing.
  if (!isPlain(theme)) {
    throw new Error('the config has no theme: `export default defineTheme({ … })`');
  }

  // Again, for a config that exports a plain object: defineTheme's own result passes as it is.
  const files = themeFiles(defineTheme(theme));
  const folder = path.resolve(root, out);

  const changed = Object.entries(files).filter(([name, text]) => {
    const file = path.join(folder, name);

    return !existsSync(file) || readFileSync(file, 'utf8') !== text;
  });

  if (!check && changed.length > 0) {
    mkdirSync(folder, { recursive: true });

    for (const [name, text] of changed) {
      writeFileSync(path.join(folder, name), text);
    }
  }

  return changed.map(([name]) => path.join(out, name));
}
