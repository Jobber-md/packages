import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import type { NextConfig } from 'next';
// With its extension: Node loads the config's modules itself, and Next has no `exports` map.
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants.js';

import { compileMessages, describeOwner, watchMessages } from '@jobber-space/i18n/compiler';

/*
 * The app's next.config.ts, `export default withI18n(config)`: its texts compiled as the config
 * loads, which `next build`, `next typegen` and `next dev` all do, so the app's scripts don't run
 * `i18n-messages`; in `next dev`, again on every change of them. And what the app's config would
 * otherwise say itself: the aliases to its two files, its catalog and its root param, the loader over the catalog, and the
 * installed packages whose texts it shows in `transpilePackages`. Node only: Next loads the
 * config in its own process, never in a page.
 */

export interface I18nOptions {
  /** The app's languages, `defineLocales`: `./src/i18n/locales.ts` by default. */
  locales?: string;
  /** The request's locale, zones and translator, `defineRequestConfig`: `./src/i18n/request.ts` by default. */
  request?: string;
  /**
   * The root param that holds the locale, the folder of the app's pages: `locale` by default,
   * `app/[locale]`. withI18n reads it for the server's default `locale`.
   */
  localeParam?: string;
  /**
   * The packages of the project that stand for the engine, re-exporting it (the loader's
   * `packages`), besides this one, which withI18n names itself.
   */
  packages?: string[];
  /** The app's folder: the current one by default, where Next runs. */
  root?: string;
  /**
   * In `next dev`, one more locale after the app's, its default one's texts accented, lengthened
   * and in brackets (`[Ĥééļļöö {name}]`): what isn't translated, and a layout that breaks with
   * longer words, show at a glance. Its code is the default locale's language in the region `XA`
   * (`en-XA`), its address `/en-XA/…`, and the language switch lists it. Never in a build.
   */
  pseudoLocale?: boolean;
}

/** What Next takes as an app's config: an object, or a function of the phase. */
export type NextConfigInput =
  | NextConfig
  | ((phase: string, context: { defaultConfig: NextConfig }) => NextConfig | Promise<NextConfig>);

/** The config `withI18n` gives Next: a function of the phase, which decides whether to watch. */
export type NextConfigFunction = (
  phase: string,
  context: { defaultConfig: NextConfig },
) => Promise<NextConfig>;

type Rules = NonNullable<NonNullable<NextConfig['turbopack']>['rules']>;
type Rule = Rules[string];
// A loader of a rule's `loaders`: its name, or its name and options.
type LoaderItem = NonNullable<Exclude<NonNullable<Rule>, unknown[]>['loaders']>[number];

const LOADER = '@jobber-space/i18n/loader';

const LOCALES_CONFIG = '@jobber-space/i18n-next/locales-config';

const REQUEST_CONFIG = '@jobber-space/i18n-next/request-config';

const CATALOGS = '@jobber-space/i18n-next/catalogs';

const ROOT_LOCALE = '@jobber-space/i18n-next/root-locale';

const PSEUDO_LOCALE = '@jobber-space/i18n-next/pseudo-locale';

// This package's name: the loader imports the registry by it (./registry.ts) in a package that
// depends on this one and not on the engine itself.
const PACKAGE = '@jobber-space/i18n-next';

// The modules of an app as its config names them: the loader looks into each for keys.
const MODULES = '*.{js,jsx,mjs,ts,tsx}';

// One compile (a build) or one watcher (`next dev`) per app in the process, however often Next
// loads the config there.
const STARTED = Symbol.for('@jobber-space/i18n-next/started');

const started = ((globalThis as { [STARTED]?: Set<string> })[STARTED] ??= new Set());

/** The app's texts compiled as its config loads, and the config with what they need. */
export function withI18n(
  config: NextConfigInput = {},
  options: I18nOptions = {},
): NextConfigFunction {
  return async (phase, context) => {
    const resolved = typeof config === 'function' ? await config(phase, context) : config;
    const root = path.resolve(options.root ?? process.cwd());
    const app = describeOwner(root);

    if (!app.catalog) {
      throw new Error(
        `@jobber-space/i18n-next: ${app.name} has no "catalog" of "i18n" in its package.json: withI18n is for an app, whose catalog joins its texts and its dependencies' ({ "catalog": ".i18n" }).`,
      );
    }

    const id = `${phase} ${root}`;
    const pseudoLocale =
      phase === PHASE_DEVELOPMENT_SERVER && options.pseudoLocale === true
        ? app.pseudoLocale
        : undefined;

    if (phase === PHASE_PRODUCTION_BUILD && !started.has(id)) {
      // `next build` and `next typegen`: a problem in the texts fails them, as `i18n-messages` did.
      console.log(compileMessages({ root }));
      started.add(id);
    } else if (phase === PHASE_DEVELOPMENT_SERVER && !started.has(id)) {
      started.add(id);
      // A problem is printed and the server goes on: the next change of the texts runs it again.
      watchMessages({ root, pseudoLocale: pseudoLocale !== undefined });
    }

    return withTexts(resolved, {
      root,
      catalog: app.catalog,
      transpilePackages: app.transpilePackages,
      pseudoLocale,
      options,
    });
  };
}

/** A path of the app as Turbopack's aliases take it: relative to the app, `./src/…`. */
function aliasPath(root: string, absolute: string): string {
  return `./${path.relative(root, absolute).split(path.sep).join('/')}`;
}

/** A file of the app that must be there, as Turbopack's aliases take it. */
function appFile(root: string, file: string, option: string): string {
  const absolute = path.resolve(root, file);

  if (!existsSync(absolute)) {
    throw new Error(
      `@jobber-space/i18n-next: no ${path.relative(root, absolute)} in the app: withI18n's \`${option}\` names the app's file (README.md, "Setting it up").`,
    );
  }

  return aliasPath(root, absolute);
}

function isLoaderItem(item: unknown): item is LoaderItem {
  return (
    typeof item === 'string' || (typeof item === 'object' && item !== null && 'loader' in item)
  );
}

function loaderName(item: LoaderItem): string {
  return typeof item === 'string' ? item : item.loader;
}

/**
 * The app's rule for its modules with the loader added, run first (the last of a list runs
 * first). A rule with conditions or a type of its own is the app's to combine: an error says so.
 */
function withLoader(rules: Rules | undefined, loader: LoaderItem): Rules {
  const existing = rules?.[MODULES];
  const loaders: unknown[] | undefined = Array.isArray(existing)
    ? existing
    : existing && !existing.condition && !existing.type && !existing.as
      ? (existing.loaders ?? [])
      : undefined;

  if (existing === undefined) {
    return { ...rules, [MODULES]: { loaders: [loader] } };
  }

  if (!loaders?.every(isLoaderItem)) {
    throw new Error(
      `@jobber-space/i18n-next: turbopack.rules['${MODULES}'] has conditions or a type: withI18n adds ${LOADER} only to a plain list of loaders. Add it there yourself and leave withI18n out.`,
    );
  }

  // Twice, the loader would wrap the keys it has already wrapped.
  if (loaders.some((item) => loaderName(item) === LOADER)) {
    throw new Error(
      `@jobber-space/i18n-next: turbopack.rules['${MODULES}'] has ${LOADER} already: withI18n adds it, take it out of next.config.ts.`,
    );
  }

  const items = [...loaders.filter(isLoaderItem), loader];

  return { ...rules, [MODULES]: Array.isArray(existing) ? items : { ...existing, loaders: items } };
}

/**
 * Whether the app's pages are under the root param `param`: `app/[param]` or `src/app/[param]`,
 * or the same inside a route group at the top, `app/(site)/[param]`.
 */
function hasRootParam(root: string, param: string): boolean {
  const folder = `[${param}]`;

  return ['app', 'src/app'].some((appDirectory) => {
    const directory = path.join(root, appDirectory);

    if (!existsSync(directory)) {
      return false;
    }

    return readdirSync(directory, { withFileTypes: true }).some(
      (entry) =>
        entry.isDirectory() &&
        (entry.name === folder ||
          (/^\(.+\)$/.test(entry.name) && existsSync(path.join(directory, entry.name, folder)))),
    );
  });
}

/**
 * The module the server reads the root param by, in the app's catalog folder: Turbopack fails a
 * build that imports a root param the app lacks, so it is written only for one the app has.
 * Written again only when it changes, so `next dev` doesn't see a change on every load.
 */
function writeRootLocale(catalog: string, param: string): string {
  const file = path.join(catalog, 'root-locale.mjs');
  const source = [
    "// Written by withI18n of @jobber-space/i18n-next: the app's root param of the locale; do not edit.",
    `export { ${param} as default } from 'next/root-params';`,
    '',
  ].join('\n');

  if (!existsSync(file) || readFileSync(file, 'utf8') !== source) {
    mkdirSync(catalog, { recursive: true });
    writeFileSync(file, source);
  }

  return file;
}

/** The module the pages read the pseudo-locale by in `next dev`, written as `writeRootLocale`'s. */
function writePseudoLocale(catalog: string, code: string): string {
  const file = path.join(catalog, 'pseudo-locale.mjs');
  const source = [
    "// Written by withI18n of @jobber-space/i18n-next in `next dev`: the app's pseudo-locale; do not edit.",
    `export default ${JSON.stringify(code)};`,
    '',
  ].join('\n');

  if (!existsSync(file) || readFileSync(file, 'utf8') !== source) {
    mkdirSync(catalog, { recursive: true });
    writeFileSync(file, source);
  }

  return file;
}

/** The config with the aliases, the loader and the packages to compile. */
function withTexts(
  config: NextConfig,
  {
    root,
    catalog,
    transpilePackages,
    pseudoLocale,
    options,
  }: {
    root: string;
    catalog: string;
    transpilePackages: string[];
    pseudoLocale: string | undefined;
    options: I18nOptions;
  },
): NextConfig {
  const loader: LoaderItem = {
    loader: LOADER,
    options: {
      sources: [{ directory: catalog }],
      packages: [...new Set([PACKAGE, ...(options.packages ?? [])])],
    },
  };
  const transpiled = [...new Set([...(config.transpilePackages ?? []), ...transpilePackages])];
  const aliases = config.turbopack?.resolveAlias;
  const param = options.localeParam ?? 'locale';

  if (!/^[A-Za-z_$][\w$]*$/.test(param)) {
    throw new Error(
      `@jobber-space/i18n-next: withI18n's \`localeParam\` is the name of a root param, the folder [${param}]: a name JavaScript takes.`,
    );
  }

  const rootLocale =
    !aliases?.[ROOT_LOCALE] && hasRootParam(root, param)
      ? aliasPath(root, writeRootLocale(catalog, param))
      : undefined;

  return {
    ...config,
    ...(transpiled.length > 0 && { transpilePackages: transpiled }),
    turbopack: {
      ...config.turbopack,
      resolveAlias: {
        // The package reads the app's two files by these names (./locales-config.ts,
        // ./request-config.ts). An alias the app gives itself wins.
        ...(!aliases?.[LOCALES_CONFIG] && {
          [LOCALES_CONFIG]: appFile(root, options.locales ?? './src/i18n/locales.ts', 'locales'),
        }),
        ...(!aliases?.[REQUEST_CONFIG] && {
          [REQUEST_CONFIG]: appFile(root, options.request ?? './src/i18n/request.ts', 'request'),
        }),
        // The server's default translator reads the app's catalog by this name (./catalogs.ts).
        // Not checked: in `next dev` a first compile that failed hasn't written it yet.
        [CATALOGS]: aliasPath(root, path.join(catalog, 'catalogs', 'index.mjs')),
        // The server's default locale (./root-locale.ts); without the folder, the package's
        // stand-in, which an app that gives its own `locale` never calls.
        ...(rootLocale && { [ROOT_LOCALE]: rootLocale }),
        // The pseudo-locale in `next dev` (./pseudo-locale.ts); elsewhere, the package's stand-in.
        ...(pseudoLocale && {
          [PSEUDO_LOCALE]: aliasPath(root, writePseudoLocale(catalog, pseudoLocale)),
        }),
        ...aliases,
      },
      rules: withLoader(config.turbopack?.rules, loader),
    },
  };
}
