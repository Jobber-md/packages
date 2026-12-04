import { existsSync } from 'node:fs';
import path from 'node:path';

import type { NextConfig } from 'next';
// With its extension: Node loads the config's modules itself, and Next has no `exports` map.
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants.js';

import { compileMessages, describeOwner, watchMessages } from '@jobber-space/i18n/compiler';

/*
 * The app's next.config.ts, `export default withI18n(config)`: its texts compiled as the config
 * loads, which `next build`, `next typegen` and `next dev` all do, so the app's scripts don't run
 * `i18n-messages`; in `next dev`, again on every change of them. And what the app's config would
 * otherwise say itself: the aliases to its two files and its catalog, the loader over it, and the
 * installed packages whose texts it shows in `transpilePackages`. Node only: Next loads the
 * config in its own process, never in a page.
 */

export interface I18nOptions {
  /** The app's languages, `defineLocales`: `./src/i18n/locales.ts` by default. */
  locales?: string;
  /** The request's locale, zones and translator, `defineRequestConfig`: `./src/i18n/request.ts` by default. */
  request?: string;
  /**
   * The packages of the project that stand for the engine, re-exporting it (the loader's
   * `packages`), besides this one, which withI18n names itself.
   */
  packages?: string[];
  /** The app's folder: the current one by default, where Next runs. */
  root?: string;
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

    if (phase === PHASE_PRODUCTION_BUILD && !started.has(id)) {
      // `next build` and `next typegen`: a problem in the texts fails them, as `i18n-messages` did.
      console.log(compileMessages({ root }));
      started.add(id);
    } else if (phase === PHASE_DEVELOPMENT_SERVER && !started.has(id)) {
      started.add(id);
      // A problem is printed and the server goes on: the next change of the texts runs it again.
      watchMessages({ root });
    }

    return withTexts(resolved, {
      root,
      catalog: app.catalog,
      transpilePackages: app.transpilePackages,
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

/** The config with the aliases, the loader and the packages to compile. */
function withTexts(
  config: NextConfig,
  {
    root,
    catalog,
    transpilePackages,
    options,
  }: { root: string; catalog: string; transpilePackages: string[]; options: I18nOptions },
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
        ...aliases,
      },
      rules: withLoader(config.turbopack?.rules, loader),
    },
  };
}
