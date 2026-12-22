import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import postcss from 'postcss';

import { componentsOf } from '../codemod/copy-look.mjs';

/*
 * `copy-look.mjs` in an app: a folder with its sources and the kit's packages linked in its
 * node_modules, as pnpm links them.
 */
const packages = fileURLToPath(new URL('../..', import.meta.url));

const kit = path.join(packages, 'components');

/** An app's folder with the given sources, by their names in src/, gone after the test. */
function appWith(t, sources) {
  const app = mkdtempSync(path.join(tmpdir(), 'copy-look-'));

  t.after(() => rmSync(app, { recursive: true, force: true }));
  mkdirSync(path.join(app, 'node_modules', '@jobber-space'), { recursive: true });
  mkdirSync(path.join(app, 'src'));

  for (const name of ['components', 'form', 'editor']) {
    symlinkSync(path.join(packages, name), path.join(app, 'node_modules', '@jobber-space', name));
  }

  writeFileSync(path.join(app, 'package.json'), '{ "type": "module" }');

  for (const [name, text] of Object.entries(sources)) {
    writeFileSync(path.join(app, 'src', name), text);
  }

  return app;
}

function run(app, ...args) {
  const command = 'node_modules/@jobber-space/components/codemod/copy-look.mjs';

  return spawnSync(process.execPath, [command, ...args], { cwd: app, encoding: 'utf8' });
}

/** The rules of a stylesheet and all it imports, in their order, without comments. */
function rulesOf(file) {
  const text = readFileSync(file, 'utf8');

  return postcss.parse(text).nodes.flatMap((node) => {
    if (node.type === 'comment') {
      return [];
    }

    if (node.type === 'atrule' && node.name === 'import') {
      const [, name] = /^['"](.+)['"]$/.exec(node.params);
      const [, owner, own] = /^@jobber-space\/(\w+)\/(.+)$/.exec(name) ?? [];

      if (owner === undefined) {
        return rulesOf(path.resolve(path.dirname(file), name));
      }

      return rulesOf(
        path.join(packages, owner, owner === 'components' ? 'src/styles' : 'dist', own),
      );
    }

    node.walkComments((comment) => {
      comment.remove();
    });

    return [node.toString().replaceAll(/\s+/g, ' ')];
  });
}

const sorted = (rules) => rules.toSorted((a, b) => (a < b ? -1 : 1));

test('with every component in use, the copy has the rules of the theme, in its order', (t) => {
  const names = readdirSync(path.join(kit, 'src/components'));
  const app = appWith(t, {
    'all.ts': [
      ...names.map((name) => `import '@jobber-space/components/${name}';`),
      "import '@jobber-space/form/use-form';",
      "import '@jobber-space/editor';",
    ].join('\n'),
  });
  const { status, stderr } = run(app, 'src', '--out', 'src/look');

  assert.equal(status, 0, stderr);

  const copy = rulesOf(path.join(app, 'src/look/styles.css'));
  const theme = [
    path.join(kit, 'src/styles/styles.css'),
    path.join(packages, 'form/dist/form.css'),
    path.join(packages, 'editor/dist/editor.css'),
  ].flatMap(rulesOf);

  // The form's and the editor's required.css come first here, and weigh nothing in either place.
  const needed = new Set(
    ['form', 'editor'].flatMap((name) => rulesOf(path.join(packages, name, 'dist/required.css'))),
  );
  const rest = (rules) =>
    rules.filter((rule) => !needed.has(rule) && !rule.startsWith('@layer theme,'));

  assert.ok(copy.length > 100);
  assert.deepEqual(rest(copy), rest(theme));
  assert.deepEqual(sorted([...new Set(copy)]), sorted([...new Set(theme)]));
});

test('an app gets the components it imports and what they draw inside, and no others', (t) => {
  const app = appWith(t, {
    'page.tsx':
      "import { DateRangePicker } from '@jobber-space/components/date-range-picker';\nexport * from './field';\n",
    'field.tsx': "import { SelectField } from '@jobber-space/form/fields/select-field';\n",
    'app.css':
      "@import '@jobber-space/components/tailwind.css';\n@import '@jobber-space/form/form.css';\n",
  });
  const { status, stdout, stderr } = run(app, 'src', '--out', 'src/look');

  assert.equal(status, 0, stderr);

  const parts = readdirSync(path.join(app, 'src/look/components'));

  for (const name of ['calendar', 'date-picker', 'segmented-control', 'select', 'field']) {
    assert.ok(parts.includes(`${name}.css`), name);
  }

  for (const name of ['table', 'dialog', 'chart']) {
    assert.ok(!parts.includes(`${name}.css`), name);
  }

  assert.ok(existsSync(path.join(app, 'src/look/form.css')));
  assert.ok(!existsSync(path.join(app, 'src/look/editor.css')));
  assert.match(stdout, /app\.css: import '\.\/look\/tailwind\.css' in place of/);
  assert.match(stdout, /app\.css: take out @jobber-space\/form\/form\.css/);

  // The app's own files: nothing says not to edit them, and nothing of the kit's look is imported.
  for (const name of readdirSync(path.join(app, 'src/look'), { recursive: true })) {
    if (name.endsWith('.css')) {
      const css = readFileSync(path.join(app, 'src/look', name), 'utf8');

      assert.doesNotMatch(css, /never by hand|\.look\.css'/, name);
      assert.doesNotMatch(css, /^@import '@jobber-space\/(?!\w+\/required\.css)/m, name);
    }
  }
});

test('a component gets the file its shortcut is drawn in, though it imports nothing of it', (t) => {
  const css = readFileSync(path.join(kit, 'src/components/kbd/kbd.css'), 'utf8');
  const owners = [...css.matchAll(/data-slot='([\w-]+)-shortcut'/g)].map(([, name]) => name);

  assert.ok(owners.includes('tooltip'));

  for (const name of owners) {
    const app = appWith(t, { 'page.ts': `import '@jobber-space/components/${name}';\n` });
    const components = componentsOf([path.join(app, 'src/page.ts')], { components: kit });

    assert.ok(components.has(name), name);
    assert.ok(components.has('kbd'), name);
  }
});

test('the variants copied are the types the props take', (t) => {
  const app = appWith(t, { 'page.ts': "import '@jobber-space/components/badge';\n" });

  assert.equal(run(app, 'src', '--out', 'src/look').status, 0);

  const file = path.join(app, 'src/look/variants.ts');
  const check = () =>
    spawnSync(
      process.execPath,
      [
        path.join(kit, 'node_modules/typescript/bin/tsc'),
        '--noEmit',
        '--skipLibCheck',
        '--strict',
        '--module',
        'nodenext',
        'src/use.ts',
        'src/look/variants.ts',
      ],
      { cwd: app, encoding: 'utf8' },
    );

  writeFileSync(
    path.join(app, 'src/use.ts'),
    "import type { BadgeProps } from '@jobber-space/components/badge';\nexport const badge: BadgeProps = { variant: 'solid', tone: 'info' };\n",
  );

  const good = check();

  assert.equal(good.status, 0, good.stdout);

  // A value taken out of the file is no longer the prop's.
  writeFileSync(file, readFileSync(file, 'utf8').replace(" | 'solid'", ''));
  assert.match(check().stdout, /TS2322/);
});

test('it writes over nothing, and says what is wrong', (t) => {
  const app = appWith(t, { 'page.ts': "import '@jobber-space/components/badge';\n" });

  assert.match(run(app, 'src').stderr, /Usage/);

  mkdirSync(path.join(app, 'src/look'));
  writeFileSync(path.join(app, 'src/look/mine.css'), '');

  const { status, stderr } = run(app, 'src', '--out', 'src/look');

  assert.equal(status, 1);
  assert.match(stderr, /not empty/);
  assert.deepEqual(readdirSync(path.join(app, 'src/look')), ['mine.css']);

  const empty = appWith(t, { 'page.ts': 'export {};\n' });

  assert.match(run(empty, 'src', '--out', 'look').stderr, /no component/);
});
