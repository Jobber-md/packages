import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const components = new URL('../dist/components/', import.meta.url).pathname;

/*
 * Files that share pieces between a component's parts or load lazily, never imported by an
 * app: what they export is the kit's own.
 */
const internalFiles = new Set([
  'calendar/calendar-months.d.ts',
  'chart/chart-colors.d.ts',
  'chart/chart-data.d.ts',
  'chart/chart-number.d.ts',
  'chart-column/column-frame.d.ts',
  'date-input/segment-render.d.ts',
  'sidebar/sidebar-drawer.d.ts',
  'theme/color.d.ts',
  'tour/tour-motion.d.ts',
]);

// Names a part exports for a sibling part of the kit alone: DatePicker's root and what it
// holds, which DateRangePicker and DateTimePicker build on.
const internalNames = new Set([
  'date-picker/chooseDateLabel',
  'date-picker/PickerInput',
  'date-picker/PickerLayoutProps',
  'date-picker/PickerOptions',
  'date-picker/PickerRoot',
  'date-picker/SdkValue',
  'date-picker/usePicker',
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

test("a component's index exports all its files export: parts, props, types, controllers", () => {
  const missing = [];

  for (const component of readdirSync(components)) {
    const index = join(components, component, 'index.d.ts');

    if (!existsSync(index)) {
      continue;
    }

    const offered = exportedNames(index);

    for (const file of readdirSync(join(components, component))) {
      const relative = `${component}/${file}`;

      if (
        !file.endsWith('.d.ts') ||
        file === 'index.d.ts' ||
        /\.(styles|core)\.d\.ts$/.test(file) ||
        internalFiles.has(relative)
      ) {
        continue;
      }

      for (const name of exportedNames(join(components, component, file))) {
        if (!offered.has(name) && !internalNames.has(`${component}/${name}`)) {
          missing.push(`${relative}: ${name}`);
        }
      }
    }
  }

  assert.deepEqual(missing, []);
});

/*
 * The shared looks an app may take (`@jobber-space/components/recipes`): the names are public
 * API, so one added or gone is a decision, made here on purpose.
 */
const publicRecipes = [
  'anchoredMotion',
  'anchoredOutOfFlow',
  'backdrop',
  'controlText',
  'inPlacePopup',
  'listGroupLabel',
  'listItem',
  'listSeparator',
  'modalMotion',
  'popupArrow',
  'popupArrowBorder',
  'popupSurface',
  'pressable',
];

test('the recipes entry offers the stable shared looks, and only them', async () => {
  const recipes = await import('@jobber-space/components/recipes');

  assert.deepEqual(Object.keys(recipes).toSorted(), publicRecipes);

  for (const [name, value] of Object.entries(recipes)) {
    const classes = [value].flat(Infinity);

    assert.ok(
      classes.length > 0 && classes.every((part) => typeof part === 'string' && part !== ''),
      `${name} is a class list`,
    );
  }
});

/*
 * The theme at run time (`@jobber-space/components/theme`): plain functions and data an app runs
 * on the server too, beside the colour scheme's preference. Public API, as the recipes are.
 */
const publicTheme = [
  'ThemeColorSync',
  'colorScheme',
  'colorTokens',
  'contrast',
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
  assert.equal(
    theme.themeToCss(theme.parseTheme({ mode: 'simple', brand: '#0f766e' })),
    ':root {\n  --seed-brand: #0f766e;\n}',
  );
});

test('no component is named as an entry of its own, which would hide it', () => {
  const entries = Object.keys(
    JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).exports,
  )
    .filter((entry) => !entry.includes('*'))
    .map((entry) => entry.slice(2));

  assert.deepEqual(
    readdirSync(components).filter((component) => entries.includes(component)),
    [],
  );
});
