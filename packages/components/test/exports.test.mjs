import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const dist = new URL('../dist/', import.meta.url).pathname;

const components = join(dist, 'components');

const { exports } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

/** The exact entries, without `./`: `styles.css` and the plumbing beside the components. */
const entries = Object.keys(exports)
  .filter((entry) => !entry.includes('*'))
  .map((entry) => entry.slice(2));

/*
 * The folders whose index is an entry: every component under `components/`, and each folder of
 * `src/` that is an entry of its own (the theme, the locale, ui-sdk's plumbing), at `dist/<name>/`.
 */
const indexFolders = [
  ...readdirSync(components).map((component) => ({
    name: component,
    path: join(components, component),
  })),
  ...entries
    .filter((entry) => typeof exports[`./${entry}`] === 'object')
    .map((entry) => ({ name: entry, path: join(dist, entry) })),
];

/*
 * Files that share pieces between a component's parts or load lazily, never imported by an
 * app: what they export is the kit's own.
 */
const internalFiles = new Set([
  'button/button-part.d.ts',
  'chart/chart-colors.d.ts',
  'chart/chart-data.d.ts',
  'chart/chart-number.d.ts',
  'chart/chart-scale.d.ts',
  'chart-column/column-frame.d.ts',
  'date-input/segment-render.d.ts',
  'date-range-picker/date-range-picker-value.d.ts',
  'discard-changes/discard-changes-link.d.ts',
  'flag/flag-store.d.ts',
  'sidebar/sidebar-drawer.d.ts',
  'theme/app-theme-to-css.d.ts',
  'theme/color.d.ts',
  'theme/color-space.d.ts',
  'theme/css-text.d.ts',
  'theme/resolve-theme.d.ts',
  'theme/token-value.d.ts',
  'tour/tour-motion.d.ts',
]);

// Names a part exports for a sibling part of the kit alone: DatePicker's root and what it
// holds, which DateRangePicker and DateTimePicker build on.
const internalNames = new Set([
  // APCA on two colours already read, for generateColors' search; `contrast` is the public one.
  'theme/lightnessContrast',
  // What `jobber-theme` reads (bin/theme-files.mjs): the names an app's config may set, a check of
  // what it exports, and what a page has before a theme.
  'theme/isPlain',
  'theme/scaleTokens',
  'theme/sizeFamilies',
  'theme/sizeFamily',
  'theme/under',
  'date-picker/PickerLayoutProps',
  'date-picker/PickerOptions',
  'date-picker/PickerRoot',
  'date-picker/HeadlessValue',
]);

/** The names a declaration file exports, values and types alike. */
function exportedNames(path) {
  const source = readFileSync(path, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

  const names = new Set();

  for (const match of source.matchAll(
    /^export (?:declare )?(?:function|const|let|class|interface|type|enum)\s+([\w$]+)/gm,
  )) {
    names.add(match[1]);
  }

  for (const match of source.matchAll(/^export (?:type )?\{([^}]*)\}/gm)) {
    for (const part of match[1].split(',')) {
      const name = part
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)
        .pop();

      if (name) {
        names.add(name);
      }
    }
  }

  return names;
}

test('an index exports all its files export: parts, props, types, controllers', () => {
  const missing = [];

  for (const { name: component, path: folder } of indexFolders) {
    const index = join(folder, 'index.d.ts');

    if (!existsSync(index)) {
      continue;
    }

    const offered = exportedNames(index);

    for (const file of readdirSync(folder)) {
      const relative = `${component}/${file}`;

      if (
        !file.endsWith('.d.ts') ||
        file === 'index.d.ts' ||
        /\.(styles|primitive|preference)\.d\.ts$/.test(file) ||
        internalFiles.has(relative)
      ) {
        continue;
      }

      for (const name of exportedNames(join(folder, file))) {
        if (!offered.has(name) && !internalNames.has(`${component}/${name}`)) {
          missing.push(`${relative}: ${name}`);
        }
      }
    }
  }

  assert.deepEqual(missing, []);
});

/*
 * The theme at run time (`@jobber-space/components/theme`): plain functions and data an app runs
 * on the server too, beside the colour scheme's preference. Public API: a name added or gone is a decision.
 */
const publicTheme = [
  'ThemeColorSync',
  'colorScheme',
  'colorTokens',
  'componentTokens',
  'contrast',
  'defaultSeeds',
  'defineTheme',
  'generateColors',
  'parseTheme',
  'readTokens',
  'themeColors',
  'themeToCss',
  'themeToStyle',
  'viewportThemeColor',
];

test('the theme entry offers the theme at run time, and loads on the server', async () => {
  const theme = await import('@jobber-space/components/theme');

  assert.deepEqual(Object.keys(theme).toSorted(), publicTheme);
  const css = theme.themeToCss(theme.parseTheme({ mode: 'simple', brand: '#0f766e' }));

  assert.match(css, /^:root,\n\[data-color-scheme\] \{\n/);
  assert.match(css, /--bg-primary: light-dark\(#0f766e, #[\da-f]{6}\);/);
});

test('no component is named as an entry of its own, which would hide it', () => {
  assert.deepEqual(
    readdirSync(components).filter((component) => entries.includes(component)),
    [],
  );
});

test('an exact entry is its own folder beside the components, built where it points', () => {
  const misplaced = [];

  for (const entry of entries.filter((entry) => typeof exports[`./${entry}`] === 'object')) {
    const { types, default: path } = exports[`./${entry}`];

    if (
      path !== `./dist/${entry}/index.js` ||
      types !== `./dist/${entry}/index.d.ts` ||
      !existsSync(join(dist, entry, 'index.js'))
    ) {
      misplaced.push(entry);
    }
  }

  assert.deepEqual(misplaced, []);
});
