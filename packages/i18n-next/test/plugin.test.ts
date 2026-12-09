/*
 * withI18n (src/plugin.ts) on an app made in a temporary folder: two languages, a namespace of
 * texts, the app's two files. What Next gets back, and what the compiler wrote as it did.
 *
 * Run: pnpm --filter @jobber-space/i18n-next test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';

import { watchMessages } from '@jobber-space/i18n/compiler';

import { withI18n } from '../dist/plugin.js';

const BUILD = 'phase-production-build';
const context = { defaultConfig: {} };
const folders: string[] = [];

after(() => {
  for (const folder of folders) {
    rmSync(folder, { recursive: true, force: true });
  }
});

/** An app with `settings` of "i18n", texts in en and ro, and its src/i18n/ files unless `bare`. */
function makeApp(
  settings: Record<string, unknown> = {
    locales: ['en', 'ro'],
    messages: 'messages',
    catalog: '.i18n',
  },
  { bare = false } = {},
): string {
  // Its real path, as the compiler gives it (macOS's tmpdir is a link).
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'i18n-next-plugin-')));

  folders.push(root);
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({ name: 'example-app', private: true, i18n: settings }),
  );

  for (const [locale, title] of [
    ['en', 'Hello {name}'],
    ['ro', 'Salut {name}'],
  ] as const) {
    mkdirSync(path.join(root, 'messages', locale), { recursive: true });
    writeFileSync(path.join(root, 'messages', locale, 'home.json'), JSON.stringify({ title }));
  }

  if (!bare) {
    mkdirSync(path.join(root, 'src/i18n'), { recursive: true });
    writeFileSync(path.join(root, 'src/i18n/locales.ts'), 'export default {};\n');
    writeFileSync(path.join(root, 'src/i18n/request.ts'), 'export default {};\n');
  }

  return root;
}

const RULE = '*.{js,jsx,mjs,ts,tsx}';

test('a build compiles the texts and gives the aliases, the loader and the rest of the config', async () => {
  const root = makeApp();
  const config = await withI18n({ reactCompiler: true }, { root })(BUILD, context);

  assert.equal(config.reactCompiler, true);
  assert.deepEqual(config.turbopack?.resolveAlias, {
    '@jobber-space/i18n-next/locales-config': './src/i18n/locales.ts',
    '@jobber-space/i18n-next/request-config': './src/i18n/request.ts',
    '@jobber-space/i18n-next/catalogs': './.i18n/catalogs/index.mjs',
  });
  assert.deepEqual(config.turbopack?.rules?.[RULE], {
    loaders: [
      {
        loader: '@jobber-space/i18n/loader',
        options: {
          sources: [{ directory: path.join(root, '.i18n') }],
          packages: ['@jobber-space/i18n-next'],
        },
      },
    ],
  });
  assert.equal(config.transpilePackages, undefined);
  assert.deepEqual(JSON.parse(readFileSync(path.join(root, '.i18n/keys.json'), 'utf8')), {
    keys: ['home.title'],
    groups: ['home'],
  });
  assert.match(readFileSync(path.join(root, 'src/generated/values.ts'), 'utf8'), /'home\.title'/);
});

test("a config that is a function of the phase is called with Next's arguments", async () => {
  const root = makeApp();
  const calls: unknown[] = [];
  const config = await withI18n(
    (phase, given) => {
      calls.push([phase, given]);

      return { poweredByHeader: false };
    },
    { root },
  )(BUILD, context);

  assert.deepEqual(calls, [[BUILD, context]]);
  assert.equal(config.poweredByHeader, false);
});

test("the app's own loaders keep their place, the i18n loader runs first (last in the list)", async () => {
  const root = makeApp();
  const config = await withI18n(
    { turbopack: { rules: { [RULE]: ['some-loader'], '*.css': ['css-loader'] } } },
    { root },
  )(BUILD, context);
  const rule = config.turbopack?.rules?.[RULE];

  assert.ok(Array.isArray(rule));
  assert.equal(rule[0], 'some-loader');
  assert.equal((rule[1] as { loader: string }).loader, '@jobber-space/i18n/loader');
  assert.deepEqual(config.turbopack?.rules?.['*.css'], ['css-loader']);
});

test('an i18n loader the app names itself, or a rule with conditions, is an error', async () => {
  const root = makeApp();

  await assert.rejects(
    withI18n(
      { turbopack: { rules: { [RULE]: { loaders: ['@jobber-space/i18n/loader'] } } } },
      { root },
    )(BUILD, context),
    /has @jobber-space\/i18n\/loader already/,
  );
  await assert.rejects(
    withI18n(
      { turbopack: { rules: { [RULE]: { loaders: ['x'], condition: 'browser' } } } },
      { root },
    )(BUILD, context),
    /has conditions or a type/,
  );
});

test('a missing file of the app is an error naming it, unless the app gives the alias itself', async () => {
  const root = makeApp(undefined, { bare: true });

  await assert.rejects(withI18n({}, { root })(BUILD, context), /no src\/i18n\/locales\.ts/);

  const aliased = {
    turbopack: {
      resolveAlias: {
        '@jobber-space/i18n-next/locales-config': './locales.ts',
        '@jobber-space/i18n-next/request-config': './request.ts',
      },
    },
  };
  const config = await withI18n(aliased, { root })(BUILD, context);

  assert.deepEqual(config.turbopack?.resolveAlias, {
    ...aliased.turbopack.resolveAlias,
    '@jobber-space/i18n-next/catalogs': './.i18n/catalogs/index.mjs',
  });
});

test("the catalog the server translates with by default is every locale's, under its code", async () => {
  const root = makeApp();

  await withI18n({}, { root })(BUILD, context);

  // As Turbopack and Node load it: JSON imported with its type.
  const { default: catalogs } = (await import(path.join(root, '.i18n/catalogs/index.mjs'))) as {
    default: unknown;
  };

  assert.deepEqual(catalogs, {
    en: { home: { title: 'Hello {name}' } },
    ro: { home: { title: 'Salut {name}' } },
  });
});

test("the app's packages that stand for the engine come after this one", async () => {
  const root = makeApp();
  const config = await withI18n(
    {},
    { root, packages: ['@example/i18n', '@jobber-space/i18n-next'] },
  )(BUILD, context);
  const rule = config.turbopack?.rules?.[RULE] as {
    loaders: { options: { packages: string[] } }[];
  };

  assert.deepEqual(rule.loaders[0]?.options.packages, ['@jobber-space/i18n-next', '@example/i18n']);
});

test("the server's default locale reads the root param the app's pages are under", async () => {
  const root = makeApp();

  mkdirSync(path.join(root, 'src/app/[locale]'), { recursive: true });

  const config = await withI18n({}, { root })(BUILD, context);

  assert.equal(
    config.turbopack?.resolveAlias?.['@jobber-space/i18n-next/root-locale'],
    './.i18n/root-locale.mjs',
  );
  assert.match(
    readFileSync(path.join(root, '.i18n/root-locale.mjs'), 'utf8'),
    /export \{ locale as default \} from 'next\/root-params';/,
  );
});

test('a root param of another name, in a route group, is `localeParam`', async () => {
  const root = makeApp();

  mkdirSync(path.join(root, 'app/(site)/[lang]'), { recursive: true });

  const config = await withI18n({}, { root, localeParam: 'lang' })(BUILD, context);

  assert.equal(
    config.turbopack?.resolveAlias?.['@jobber-space/i18n-next/root-locale'],
    './.i18n/root-locale.mjs',
  );
  assert.match(
    readFileSync(path.join(root, '.i18n/root-locale.mjs'), 'utf8'),
    /export \{ lang as default \} from 'next\/root-params';/,
  );
});

test('without the folder, nothing imports a root param the app lacks', async () => {
  const root = makeApp();

  // Pages under [lang], `localeParam` not given: the app gives its own `locale`.
  mkdirSync(path.join(root, 'app/[lang]'), { recursive: true });

  const config = await withI18n({}, { root })(BUILD, context);

  assert.equal(config.turbopack?.resolveAlias?.['@jobber-space/i18n-next/root-locale'], undefined);
  assert.equal(existsSync(path.join(root, '.i18n/root-locale.mjs')), false);
});

test('a `localeParam` that is no name is an error', async () => {
  const root = makeApp();

  await assert.rejects(
    withI18n({}, { root, localeParam: "x } from 'y'; //" })(BUILD, context),
    /is the name of a root param/,
  );
});

test('a package without a catalog is no app', async () => {
  const root = makeApp({ locales: ['en', 'ro'], messages: 'messages' });

  await assert.rejects(withI18n({}, { root })(BUILD, context), /has no "catalog"/);
});

test('a problem in the texts fails the build, as `i18n-messages` did', async () => {
  const root = makeApp();

  writeFileSync(path.join(root, 'messages/ro/home.json'), JSON.stringify({ title: 'Salut' }));

  await assert.rejects(withI18n({}, { root })(BUILD, context), /ICU arguments differ/);
  assert.equal(existsSync(path.join(root, '.i18n/keys.json')), false);
});

test('the watcher of `next dev` compiles again when a text changes', async () => {
  const root = makeApp();
  const catalog = path.join(root, '.i18n/catalogs/en.json');
  const stop = watchMessages({ root }, { compiled: () => {} });

  // One file, so the texts are right at every moment the watcher may run.
  const change = () =>
    writeFileSync(
      path.join(root, 'messages/en/home.json'),
      JSON.stringify({ title: 'Hi there {name}' }),
    );

  try {
    assert.match(readFileSync(catalog, 'utf8'), /Hello \{name\}/);
    change();

    // The watcher waits 100 ms after the last change; a loaded machine may take longer. On macOS,
    // `fs.watch` starts its FSEvents stream on a thread of its own a moment after it returns, and
    // says nothing when it does: a change made before then is never seen. So the test saves the
    // same text again every second until the catalog has it, as a person would save the file
    // again; one second leaves the watcher time to compile in between.
    for (
      let waited = 0;
      !readFileSync(catalog, 'utf8').includes('Hi there') && waited < 10_000;
      waited += 50
    ) {
      await new Promise((resolve) => setTimeout(resolve, 50));

      if (waited % 1000 === 950) {
        change();
      }
    }

    assert.match(readFileSync(catalog, 'utf8'), /Hi there \{name\}/);
  } finally {
    stop();
  }
});

/**
 * What `next dev` gets for the app in `root` with `options`, and the catalogs it wrote, run in a
 * process of its own: `next dev`'s watcher keeps it alive, and is never stopped.
 */
function inDevelopment(root: string, options: Record<string, unknown>) {
  const plugin = new URL('../dist/plugin.js', import.meta.url).href;
  const script = `
    import { readdirSync } from 'node:fs';
    import { withI18n } from ${JSON.stringify(plugin)};

    const config = await withI18n({}, ${JSON.stringify({ root, ...options })})('phase-development-server', { defaultConfig: {} });

    console.log(JSON.stringify({
      aliases: config.turbopack.resolveAlias,
      catalogs: readdirSync(${JSON.stringify(path.join(root, '.i18n/catalogs'))}).toSorted(),
    }));
    process.exit(0);
  `;
  const run = spawnSync(process.execPath, ['--input-type=module', '--eval', script], {
    cwd: root,
    encoding: 'utf8',
  });

  assert.equal(run.status, 0, run.stderr);

  return JSON.parse(run.stdout.trim().split('\n').at(-1)!) as {
    aliases: Record<string, string>;
    catalogs: string[];
  };
}

test('`pseudoLocale`: in `next dev`, the catalog in en-XA and the module the pages read it by', async () => {
  const root = makeApp();
  const development = inDevelopment(root, { pseudoLocale: true });

  assert.deepEqual(development.catalogs, ['en-XA.json', 'en.json', 'index.mjs', 'ro.json']);
  assert.equal(
    development.aliases['@jobber-space/i18n-next/pseudo-locale'],
    './.i18n/pseudo-locale.mjs',
  );
  assert.match(
    readFileSync(path.join(root, '.i18n/pseudo-locale.mjs'), 'utf8'),
    /^export default "en-XA";$/m,
  );
  assert.deepEqual(JSON.parse(readFileSync(path.join(root, '.i18n/catalogs/en-XA.json'), 'utf8')), {
    home: { title: '[Ĥééļļöö {name}]' },
  });

  // Never in a build: its catalog is gone, and the pages read the package's stand-in.
  const build = await withI18n({}, { root, pseudoLocale: true })(BUILD, context);

  assert.equal(build.turbopack?.resolveAlias?.['@jobber-space/i18n-next/pseudo-locale'], undefined);
  assert.equal(existsSync(path.join(root, '.i18n/catalogs/en-XA.json')), false);
});

test('without `pseudoLocale`, `next dev` has none', () => {
  const development = inDevelopment(makeApp(), {});

  assert.deepEqual(development.catalogs, ['en.json', 'index.mjs', 'ro.json']);
  assert.equal(development.aliases['@jobber-space/i18n-next/pseudo-locale'], undefined);
});
