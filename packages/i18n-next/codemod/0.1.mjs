#!/usr/bin/env node
/*
 * Moves a package of a project to i18n and i18n-next 0.1.0. Run it once, after the upgrade, for each
 * package whose package.json has "i18n", an app or not:
 *
 *   node node_modules/@jobber-space/i18n-next/codemod/0.1.mjs apps/web packages/contracts
 *
 * It rewrites what it can be sure of:
 *
 * - package.json: `catalog` and `generateLocales` leave "i18n"; a Node app, which had a `catalog`
 *   and has no next.config, says `"app": true`; a Next app's scripts lose `i18n-messages`, which
 *   `withI18n` runs;
 * - in a Next app, what the package exports itself comes from it: the names of the app's
 *   `i18n/navigation` from `@jobber-space/i18n-next/navigation`, those of `generated/locales` from
 *   `@jobber-space/i18n-next/locales`;
 * - `languageName` and the engine's names come from `@jobber-space/i18n`.
 *
 * It lists what is a person's to do: the app's own `src/i18n/` files, the config, the root layout
 * and the proxy (README.md, "From 0.0.x").
 */
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ENGINE = '@jobber-space/i18n';
const NEXT = '@jobber-space/i18n-next';

/** What `@jobber-space/i18n-next/navigation` exports, of what an app's own module did. */
const navigation = new Set([
  'Href',
  'Link',
  'LinkHref',
  'LinkProps',
  'LocalPath',
  'Pathname',
  'StaticPathname',
  'localPath',
  'localeCookie',
  'localizedPath',
  'redirect',
  'useCurrentPath',
  'useRouter',
]);

const locales = new Set(['Locale', 'defaultLocale', 'isLocale', 'locales']);

/** What only a person can move, by what the source says. */
const byHand = [
  [
    /\blanguageNameIn\b/,
    'languageNameIn is gone: `useLanguageName()` of @jobber-space/i18n-next/client, or `languageName(format, code, locale)` of the engine',
  ],
  [
    /\bdefineLocales\b/,
    'defineLocales is gone: the languages are "locales" of "i18n" in package.json',
  ],
  [
    /\bdefineRequestConfig\b/,
    "defineRequestConfig is gone: `timeZone` is withI18n's, and src/i18n/request.ts exports only `getRequestTimeZone`",
  ],
  [
    /\bcreateNavigation\b/,
    "createNavigation is gone: @jobber-space/i18n-next/navigation has the app's pages",
  ],
  [
    /\b(?:routeRequestLocale|splitLocale|localeResponse)\b/,
    'the proxy is `localeProxy(request, ({ path, url }) => …)`',
  ],
  [
    /<LocaleProvider\b[^>]*\btimeZone=/,
    'the root layout renders `<I18nProvider>` of @jobber-space/i18n-next/server',
  ],
  [
    /\.i18n\/catalogs\//,
    'the catalog: `getTranslations(locale)` in a Next app, src/generated/translator.ts in a Node one',
  ],
  [
    /['"]@jobber-space\/(?:i18n\/loader|i18n-next\/(?:locales|request)-config)['"]/,
    "the loader and the aliases are withI18n's",
  ],
];

/**
 * A module moved: its source, and what is left to a person. `ownNavigation` keeps the names the
 * app's module defines in a way of its own.
 */
export function moveSource(source, { next = true, ownNavigation = new Set() } = {}) {
  const moved = source.replace(
    /\b(import|export)(\s+type)?\s*\{([^}]*)\}\s*from\s*(['"])([^'"]+)\4;?/g,
    (statement, verb, type = '', list, quote, from) => {
      const [names, target] =
        next && /^(?:[#@~]|\.{1,2})\/(?:.*\/)?i18n\/navigation(?:\.[jt]s)?$/.test(from)
          ? [
              new Set([...navigation].filter((name) => !ownNavigation.has(name))),
              `${NEXT}/navigation`,
            ]
          : next && /^(?:[#@~]|\.{1,2})\/(?:.*\/)?generated\/locales(?:\.[jt]s)?$/.test(from)
            ? [locales, `${NEXT}/locales`]
            : from === `${NEXT}/language-name` || from === NEXT
              ? [undefined, ENGINE]
              : [];

      if (!target) {
        return statement;
      }

      const items = list
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      const nameOf = (item) => item.replace(/^type\s+/, '').split(/\s+as\s+/)[0];
      const goes = items.filter((item) => !names || names.has(nameOf(item)));
      const stays = items.filter((item) => !goes.includes(item));
      const written = (which, source_) =>
        `${verb}${type} { ${which.join(', ')} } from ${quote}${source_}${quote};`;

      if (goes.length === 0) {
        return statement;
      }

      return [written(goes, target), ...(stays.length > 0 ? [written(stays, from)] : [])].join(
        '\n',
      );
    },
  );

  return {
    source: moved,
    left: byHand.filter(([pattern]) => pattern.test(moved)).map(([, what]) => what),
  };
}

/** A package.json moved. `next`: whether the package is a Next app. */
export function moveManifest(manifest, { next }) {
  if (manifest.i18n === undefined) {
    return manifest;
  }

  const { catalog, generateLocales: _, ...settings } = manifest.i18n;
  const scripts = Object.fromEntries(
    Object.entries(manifest.scripts ?? {}).map(([name, script]) => [
      name,
      next
        ? script.replace(/\bi18n-messages && /g, '').replace(/ && i18n-messages(?= &&|$)/g, '')
        : script,
    ]),
  );

  return {
    ...manifest,
    ...(manifest.scripts && { scripts }),
    i18n: { ...settings, ...(catalog !== undefined && !next && { app: true }) },
  };
}

/** The names of the app's `i18n/navigation` that are its own code and not the package's. */
function ownNames(root) {
  const file = path.join(root, 'src/i18n/navigation.ts');
  const source = existsSync(file) ? readFileSync(file, 'utf8') : '';

  return new Set(
    [...source.matchAll(/^export (?:async )?function (\w+)/gm)].map(([, name]) => name),
  );
}

function* modules(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (
        !entry.name.startsWith('.') &&
        !['node_modules', 'dist', 'generated'].includes(entry.name)
      ) {
        yield* modules(file);
      }
    } else if (/\.[cm]?[jt]sx?$/.test(entry.name)) {
      yield file;
    }
  }
}

function run(root) {
  const manifestFile = path.join(root, 'package.json');
  const next = ['ts', 'mts', 'js', 'mjs'].some((extension) =>
    existsSync(path.join(root, `next.config.${extension}`)),
  );
  const ownNavigation = ownNames(root);
  let changed = 0;

  const write = (file, before, after) => {
    if (before !== after) {
      writeFileSync(file, after);
      changed += 1;
    }
  };

  const manifest = readFileSync(manifestFile, 'utf8');
  const settings = JSON.parse(manifest);
  const moved = moveManifest(settings, { next });

  // Written only when a setting moved: the file's own formatting stays otherwise.
  if (JSON.stringify(moved) !== JSON.stringify(settings)) {
    write(manifestFile, manifest, `${JSON.stringify(moved, null, 2)}\n`);
  }

  for (const file of modules(root)) {
    const before = readFileSync(file, 'utf8');
    const { source, left } = moveSource(before, { next, ownNavigation });

    write(file, before, source);

    for (const what of left) {
      console.log(`  ${path.relative(process.cwd(), file)}: ${what}`);
    }
  }

  console.log(`${root}: ${changed} file(s) changed`);
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const roots = process.argv.slice(2);

  if (roots.length === 0) {
    console.error('Name the packages to move: 0.1.mjs apps/web packages/contracts');
    process.exit(1);
  }

  roots.forEach(run);
}
