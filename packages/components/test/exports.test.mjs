import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const dist = new URL('../dist/', import.meta.url).pathname;

const components = join(dist, 'components');

const { exports } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

/** The exact entries, without `./`: `required.css` and the plumbing beside the components. */
const entries = Object.keys(exports)
  .filter((entry) => !entry.includes('*'))
  .map((entry) => entry.slice(2));

/*
 * The folders whose index is an entry: every component under `components/`, and each folder of
 * `src/` that is an entry of its own (the colour scheme, the locale, ui-sdk's plumbing), at `dist/<name>/`.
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
  // The names of the props and the states, which `checkVariants` alone reads.
  'check-variants/prop-names.d.ts',
  'check-variants/state-names.d.ts',
  'button/button-part.d.ts',
  'chart/chart-colors.d.ts',
  'chart/chart-data.d.ts',
  'chart/chart-number.d.ts',
  'chart/chart-scale.d.ts',
  'chart-column/column-frame.d.ts',
  'copy/copier.d.ts',
  'date-input/segment-render.d.ts',
  'date-range-picker/date-range-picker-value.d.ts',
  'discard-changes/discard-changes-link.d.ts',
  'flag/flag-store.d.ts',
  'input/input-part.d.ts',
  'sidebar/sidebar-current.d.ts',
  'sidebar/sidebar-drawer.d.ts',
  'sidebar/sidebar-indicator.d.ts',
  'sidebar/sidebar-shared.d.ts',
  'stepper/stepper-focus.d.ts',
  'stepper/stepper-steps.d.ts',
  'tabs/tabs-selection.d.ts',
  'tour/tour-motion.d.ts',
]);

// Names a part exports for a sibling part of the kit alone: DatePicker's root and what it
// holds, which DateRangePicker and DateTimePicker build on.
const internalNames = new Set([
  'date-picker/PickerLayoutProps',
  'date-picker/PickerOptions',
  'date-picker/PickerRoot',
  'date-picker/HeadlessValue',
  // What a tour's step is drawn on.
  'popover/PopoverPanel',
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

/* Light and dark, which an app's root layout sets up: a name added or gone is a decision. */
test('the color-scheme entry offers the scheme, and loads on the server', async () => {
  const scheme = await import('@jobber-space/components/color-scheme');

  assert.deepEqual(Object.keys(scheme).toSorted(), [
    'BrowserBarColor',
    'colorScheme',
    'viewportThemeColor',
  ]);
  assert.deepEqual(scheme.viewportThemeColor({ light: '#fdf8f1', dark: '#1a1712' }), [
    { media: '(prefers-color-scheme: light)', color: '#fdf8f1' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1712' },
  ]);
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
