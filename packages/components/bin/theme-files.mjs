/*
 * An app's theme (`theme.config.ts`, `defineTheme`) as the files its CSS imports: what
 * `jobber-theme` (./jobber-theme.mjs) writes. It reads the kit's build.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { inputs, themeKeys } from '../dist/styles/tokens.js';
import { defineTheme } from '../dist/theme/index.js';
import { resolveTheme } from '../dist/theme/resolve-theme.js';
import { appThemeToCss } from '../dist/theme/theme-to-css.js';
import { cnConfigModule } from './class-groups.mjs';

const configNames = ['theme.config.ts', 'theme.config.mts', 'theme.config.js', 'theme.config.mjs'];

/** Every name the kit has: its custom properties and its keys in Tailwind's theme. */
const kitNames = new Set([
  ...themeKeys.flat(),
  ...inputs,
  ...resolveTheme({ mode: 'advanced' }).keys(),
]);

/*
 * A width in a query (`@columns:`, `wide:`) can't read a custom property, so these two namespaces'
 * keys hold the value itself.
 */
const queried = /^(?:breakpoint|container)-/;

const indent = (css) => css.replaceAll(/^(?=.)/gm, '  ');

/** The files' texts, by name, for a theme `defineTheme` returned. */
export function themeFiles(theme) {
  const names = Object.keys(theme.tokens ?? {});
  const taken = names.filter((name) => kitNames.has(name));

  if (taken.length > 0) {
    throw new Error(
      `${taken.map((name) => `tokens.${name}`).join(', ')}: the kit's own name. Take another, or set the kit's --${taken[0]} in the app's CSS`,
    );
  }

  const css = appThemeToCss(theme);
  const values = resolveTheme({ mode: 'advanced' }, theme);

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
 * tenant's theme (\`themeToCss\`), outside layers, wins over both.
 */
${css === '' ? '' : `@layer theme {\n${indent(css)}\n}\n`}`,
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
  const { default: theme } = await import(pathToFileURL(configPath(root, config)).href);

  if (typeof theme !== 'object' || theme === null) {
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
