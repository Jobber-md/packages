import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import { compileCss } from './tailwind.mjs';

/*
 * `jobber-theme` in an app: a folder with a theme.config.ts and the package linked in its
 * node_modules, as pnpm links it.
 */
const kit = fileURLToPath(new URL('..', import.meta.url));

const command = join('node_modules', '@jobber-space', 'components', 'bin', 'jobber-theme.mjs');

const imported = "import { defineTheme } from '@jobber-space/components/theme';\n";

const config = `${imported}
export default defineTheme({
  seeds: { brand: '#3b4fd8' },
  roundness: 3,
  tokens: {
    'color-promo': { light: '#8a5a00', dark: '#ffd27a' },
    'color-hero': ({ seeds }) => \`oklch(from \${seeds.brand} 0.3 c h)\`,
    'gap-section': '2.5rem',
    'container-columns': '50rem',
    'text-display': 'clamp(2.25rem, 1.5rem + 3.2vw, 4rem)',
    'text-display--line-height': '1.05',
  },
});
`;

/** An app's folder with the given theme.config.ts, gone after the test. */
function appWith(t, source) {
  const app = mkdtempSync(join(tmpdir(), 'jobber-theme-'));

  t.after(() => rmSync(app, { recursive: true, force: true }));
  mkdirSync(join(app, 'node_modules', '@jobber-space'), { recursive: true });
  symlinkSync(kit, join(app, 'node_modules', '@jobber-space', 'components'));
  writeFileSync(join(app, 'package.json'), '{ "type": "module" }');

  if (source !== undefined) {
    writeFileSync(join(app, 'theme.config.ts'), source);
  }

  return app;
}

const run = (app, ...args) =>
  execFileSync(process.execPath, [command, ...args], { cwd: app, encoding: 'utf8' });

/** The message of a run that fails. */
function failure(app, ...args) {
  const { status, stderr } = spawnSync(process.execPath, [command, ...args], {
    cwd: app,
    encoding: 'utf8',
  });

  assert.equal(status, 1);

  return stderr;
}

test('writes the theme, its Tailwind keys and the cn config, and only what changed', (t) => {
  const app = appWith(t, config);

  assert.match(run(app), /wrote/);
  assert.deepEqual(readdirSync(join(app, '.theme')).toSorted(), [
    'cn.config.mjs',
    'tailwind.css',
    'theme.css',
    'theme.d.ts',
  ]);

  const css = readFileSync(join(app, '.theme', 'theme.css'), 'utf8');

  assert.match(css, /@layer theme \{\n {2}:root,\n {2}\[data-color-scheme\] \{/);
  assert.match(css, /--bg-primary: light-dark\(#3b4fd8, #/);
  assert.match(css, /--color-promo: light-dark\(#8a5a00, #ffd27a\);/);
  assert.match(css, /--roundness: 3;/);
  // Plain CSS: an app without Tailwind imports this one.
  assert.doesNotMatch(css, /@theme|@import/);

  const { mtimeMs } = statSync(join(app, '.theme', 'theme.css'));

  assert.match(run(app), /up to date/);
  assert.equal(statSync(join(app, '.theme', 'theme.css')).mtimeMs, mtimeMs);
});

test('compiled after the kit, the app’s theme wins and its tokens have utilities', async (t) => {
  const app = appWith(t, config);

  run(app);

  const compiler = await compileCss(
    `@import 'tailwindcss';\n@import '${kit}src/styles/tailwind.css';\n@import './.theme/tailwind.css';`,
    app,
  );
  const built = compiler
    .build([
      'bg-promo',
      'text-promo',
      'gap-section',
      'text-display',
      '@columns:flex',
      'bg-primary',
      'bg-red-500',
    ])
    .replace(/\s+/g, ' ');

  assert.match(built, /\.bg-promo \{ background-color: var\(--color-promo\)/);
  assert.match(built, /\.text-promo \{ color: var\(--color-promo\)/);
  assert.match(built, /\.gap-section \{ gap: var\(--gap-section\)/);
  assert.match(
    built,
    /\.text-display \{ font-size: var\(--text-display\); line-height: var\(--tw-leading, var\(--text-display--line-height\)\)/,
  );
  // A query can't read a variable.
  assert.match(built, /@container \(width >= 50rem\)/);
  assert.match(built, /\.bg-primary \{ background-color: var\(--bg-primary\)/);
  assert.doesNotMatch(built, /bg-red-500/);
  assert.ok(
    built.lastIndexOf('--bg-primary: light-dark(#3b4fd8') > built.indexOf('--bg-primary: light'),
    "the app's brand comes after the kit's",
  );
});

test("the cn config has the kit's namespaces and the app's", async (t) => {
  const app = appWith(t, config);

  run(app);

  const { default: cn } = await import(join(app, '.theme', 'cn.config.mjs'));
  const groups = cn.extend.classGroups;

  assert.ok(groups.gap[0].gap.includes('section'));
  assert.ok(groups['max-w'].some((group) => group['max-w'].includes('columns')));
  assert.ok(groups.h[0].h.includes('control-md'));
});

test('a theme with nothing of its own leaves the kit’s', (t) => {
  const app = appWith(t, `${imported}export default defineTheme({});\n`);

  run(app, '--out', 'src/theme');

  for (const name of ['theme.css', 'tailwind.css']) {
    assert.doesNotMatch(readFileSync(join(app, 'src', 'theme', name), 'utf8'), /@layer|@theme/);
  }
});

test('--check writes nothing and fails until the files are what the config says', (t) => {
  const app = appWith(t, config);

  assert.match(failure(app, '--check'), /not up to date/);
  assert.equal(existsSync(join(app, '.theme')), false);

  run(app);
  assert.match(run(app, '--check'), /up to date/);
  writeFileSync(join(app, 'theme.config.ts'), config.replace('#3b4fd8', '#0f766e'));
  assert.match(failure(app, '--check'), /theme\.css: not up to date/);
});

/** A theme.config.ts with the given theme. */
const theme = (source) => `${imported}export default defineTheme(${source});\n`;

test('fails with the reason, and writes nothing', (t) => {
  for (const [source, reason] of [
    [undefined, /no theme\.config\.ts/],
    ['export const theme = {};\n', /the config has no theme/],
    [theme(`{ seeds: { brand: 'blue-ish' } }`), /seeds\.brand: not a colour/],
    ['export default () => ({});\n', /the config has no theme/],
    [theme(`{ tokens: { 'height-nav': '4rem' } }`), /tokens\.height-nav: .* set it in scales/],
    [theme(`{ tokens: { 'button-radius': '0' } }`), /tokens\.button-radius: .* in components/],
    [theme(`{ scales: { 'height-controls': '4rem' } }`), /scales\.height-controls: not a step/],
    [theme(`{ components: { 'buton-radius': '0' } }`), /components\.buton-radius: not a comp/],
    [
      theme(`{ sizes: { button: { '2xl': { width: '4rem' } } } }`),
      /sizes\.button\.2xl\.width: not one of height, padding/,
    ],
    [theme(`{ tokens: { 'chart-1': '#000' } }`), /tokens\.chart-1: the kit's own colour/],
    [theme(`{ tokens: { 'breakpoint-wide': 'var(--x)' } }`), /tokens\.breakpoint-wide: a width/],
  ]) {
    const app = appWith(t, source);

    assert.match(failure(app), reason);
    assert.equal(existsSync(join(app, '.theme')), false);
  }

  assert.match(failure(appWith(t, config), '--colour'), /--colour/);
  assert.match(failure(appWith(t, config), '--watch', '--check'), /has no --watch/);
});

test('a theme that comes later, a promise, is awaited', (t) => {
  const app = appWith(
    t,
    `${imported}export default Promise.resolve(defineTheme({ seeds: { brand: '#3b4fd8' } }));\n`,
  );

  run(app);
  assert.match(readFileSync(join(app, '.theme', 'theme.css'), 'utf8'), /#3b4fd8/);
});

const styled = theme(`{
  tones: { premium: '#7c3aed' },
  scales: { 'radius-lg': '1rem', 'transition-duration-fast': '50ms' },
  components: { 'button-radius': '999px', 'card-bg': { light: '#fff', dark: '#111' } },
  sizes: {
    button: { '2xl': { height: '3.5rem' }, xs: { height: '1.5rem' } },
    chip: { '2xl': { height: '3rem' } },
    table: { xs: { 'row-height': '1.75rem', 'table-head-font-size': 'var(--text-xs)' } },
  },
}`);

test('scales, components and tones are in the theme’s layer, sizes above the components’', (t) => {
  const app = appWith(t, styled);

  run(app);

  const css = readFileSync(join(app, '.theme', 'theme.css'), 'utf8');
  const [layered, unlayered] = css.split(/\n\}\n/, 2);

  assert.match(layered, /@layer theme \{\n {2}:root,\n {2}\[data-color-scheme\] \{/);
  assert.match(layered, / {4}--radius-lg: 1rem;/);
  assert.match(layered, / {4}--button-radius: 999px;/);
  assert.match(layered, / {4}--card-bg: light-dark\(#fff, #111\);/);
  assert.match(layered, / {2}\[data-tone='premium'\] \{\n {4}--tone-/);
  // The kit's 0 for a reader who asks for less motion stands.
  assert.match(
    layered,
    /@media \(prefers-reduced-motion: no-preference\) \{[^}]*--transition-duration-fast: 50ms;/,
  );
  assert.equal(css.match(/--transition-duration-fast/g).length, 1);

  assert.match(unlayered, /^\n\[data-size='2xl'\] \{\n {2}--ui-button-height: 3\.5rem;/);
  assert.ok(css.includes("[data-slot='chip-group'][data-size='2xl'] [data-slot='chip'] {"));
  assert.match(css, /--ui-table-row-height: 1\.75rem;\n {2}--table-head-font-size: var/);
});

test('the types of `tone` and `size` take what the config adds, and nothing else', (t) => {
  const app = appWith(t, styled);

  run(app);

  const check = (source) => {
    writeFileSync(join(app, 'use.ts'), source);

    return spawnSync(
      process.execPath,
      [
        join(kit, 'node_modules', 'typescript', 'bin', 'tsc'),
        '--noEmit',
        '--skipLibCheck',
        '--strict',
        '--module',
        'nodenext',
        'use.ts',
        '.theme/theme.d.ts',
      ],
      { encoding: 'utf8', cwd: app },
    );
  };
  const props = "import type { ButtonProps } from '@jobber-space/components/button';";

  const good = check(`${props}\nexport const p: ButtonProps = { size: '2xl', tone: 'premium' };`);

  assert.equal(good.status, 0, good.stdout);
  assert.match(
    check(`${props}\nexport const p: ButtonProps = { size: '3xl' };`).stdout,
    /TS2820|TS2322/,
  );
});

/** Waits until it holds, and fails when it doesn't in ten seconds. */
async function until(holds, what) {
  for (let tries = 0; tries < 200; tries += 1) {
    if (holds()) {
      return;
    }

    await wait(50);
  }

  assert.fail(what);
}

test('--watch writes again when a module the config imports changes, after a mistake too', async (t) => {
  const app = appWith(
    t,
    `${imported}import { brand } from './brand.ts';\nexport default defineTheme({ seeds: { brand } });\n`,
  );
  const brand = (value) =>
    writeFileSync(join(app, 'brand.ts'), `export const brand = '${value}';\n`);
  const written = (value) => () => {
    const file = join(app, '.theme', 'theme.css');

    return existsSync(file) && readFileSync(file, 'utf8').includes(value);
  };

  brand('#3b4fd8');

  const child = spawn(process.execPath, [command, '--watch'], { cwd: app });
  let output = '';

  for (const stream of [child.stdout, child.stderr]) {
    stream.setEncoding('utf8').on('data', (text) => {
      output += text;
    });
  }

  const ended = new Promise((resolve) => {
    child.on('exit', resolve);
  });

  try {
    await until(written('#3b4fd8'), 'the first run writes the theme');
    await until(() => output.includes('Completed running'), 'the first run ends');
    brand('blue-ish');
    await until(() => output.includes('not a colour'), 'a mistake is printed');
    await until(() => output.includes('Failed running'), 'the failed run ends');
    brand('#0f766e');
    await until(written('#0f766e'), 'the next change is written');
  } finally {
    child.kill('SIGTERM');
    await ended;
  }
});
