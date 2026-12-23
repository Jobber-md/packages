import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

import type { NextConfig } from 'next';
// With its extension: Node loads the config's modules itself, and Next has no `exports` map.
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants.js';

import { compileMessages, describeOwner, watchMessages } from '@jobber-space/i18n/compiler';

import type { AppConfig } from './app-config.js';
import { defaultLocaleCookieMaxAge } from './locale-names.js';
import type { LocalePrefix } from './locales.js';

/*
 * The app's next.config.ts, `export default withI18n(config, { timeZone })`: its texts compiled as the config
 * loads, which `next build`, `next typegen` and `next dev` all do, so the app's scripts don't run
 * `i18n-messages`; in `next dev`, again on every change of them. And what the app's config would
 * otherwise say itself: the aliases to what the package reads of the app (its languages and
 * settings, its catalog, its root param, its request's zone), the loader over the catalog, and the
 * installed packages whose texts it shows in `transpilePackages`. Node only: Next loads the config in
 * its own process, never in a page.
 */

export interface I18nOptions {
  /**
   * The app's zone, a constant: the static shells', and every date's where `src/i18n/request.ts`
   * gives no zone of the request. Never the process's zone (UTC in most containers), nor the
   * browser's.
   */
  timeZone: string;
  /** Whether the default locale's addresses carry its prefix: `always` by default. */
  localePrefix?: LocalePrefix;
  /**
   * How long, in seconds, the NEXT_LOCALE cookie keeps the language a person picked: a year by
   * default; `'session'` for a cookie the browser drops when it closes.
   */
  localeCookieMaxAge?: number | 'session';
  /**
   * The root param that holds the locale, the folder of the app's pages: `locale` by default,
   * `app/[locale]`.
   */
  localeParam?: string;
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

const APP_CONFIG = '@jobber-space/i18n-next/app-config';

const REQUEST = '@jobber-space/i18n-next/request';

const CATALOGS = '@jobber-space/i18n-next/catalogs';

const ROOT_LOCALE = '@jobber-space/i18n-next/root-locale';

// The app's reader of the request's zone (./request.ts), if it has one.
const REQUEST_FILE = 'src/i18n/request.ts';

// The modules of an app as its config names them: the loader looks into each for keys.
const MODULES = '*.{js,jsx,mjs,ts,tsx}';

// One compile (a build) or one watcher (`next dev`) per app in the process, however often Next
// loads the config there.
const STARTED = Symbol.for('@jobber-space/i18n-next/started');

const started = ((globalThis as { [STARTED]?: Set<string> })[STARTED] ??= new Set());

/** The app's texts compiled as its config loads, and the config with what they need. */
export function withI18n(config: NextConfigInput, options: I18nOptions): NextConfigFunction {
  return async (phase, context) => {
    const resolved = typeof config === 'function' ? await config(phase, context) : config;
    const root = path.resolve(options.root ?? process.cwd());

    checkTimeZone(options.timeZone);

    const app = describeOwner(root);

    if (!app.catalog) {
      throw new Error(
        `@jobber-space/i18n-next: no next.config in ${root}: withI18n is for a Next app, in its own folder (its \`root\`).`,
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
      locales: app.locales,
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

/** Fails on a zone `Intl` doesn't know: it would throw on a visitor's page otherwise. */
function checkTimeZone(timeZone: unknown): void {
  try {
    if (typeof timeZone === 'string' && timeZone !== '') {
      new Intl.DateTimeFormat('en', { timeZone });

      return;
    }
  } catch {
    // Said below.
  }

  throw new Error(
    `@jobber-space/i18n-next: withI18n(config, { timeZone }) takes the app's zone, 'Europe/Bucharest', not ${JSON.stringify(timeZone)}.`,
  );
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
 * A module for the app, written again only when it changes, so `next dev` doesn't see a change on
 * every load; through a rename, as another process (`next typegen` beside a build) may read it.
 */
function writeModule(file: string, lines: string[]): string {
  const source = [
    '// Generated by withI18n of @jobber-space/i18n-next; do not edit.',
    ...lines,
    '',
  ].join('\n');

  if (!existsSync(file) || readFileSync(file, 'utf8') !== source) {
    const temporary = `${file}.${process.pid}.tmp`;

    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(temporary, source);
    renameSync(temporary, file);
  }

  return file;
}

/**
 * The app's types for the package (`Register` of ./locales.ts): its languages, and Next's list of
 * its pages, which `next typegen` and `next build` write.
 */
function writeTypes(root: string, locales: string[], param: string, distDir: string): void {
  const directory = path.join(root, 'src/generated');
  const routes = path.relative(directory, path.resolve(root, distDir, 'types/routes'));

  writeModule(path.join(directory, 'i18n.ts'), [
    `import type { AppRoutes } from '${routes.split(path.sep).join('/')}';`,
    '',
    "declare module '@jobber-space/i18n-next/locales' {",
    '  interface Register {',
    `    locale: ${locales.map((locale) => `'${locale}'`).join(' | ')};`,
    '    routes: AppRoutes;',
    `    localeParam: '${param}';`,
    '  }',
    '}',
  ]);
}

/** The config with the aliases, the loader and the packages to compile. */
function withTexts(
  config: NextConfig,
  {
    root,
    catalog,
    locales,
    transpilePackages,
    pseudoLocale,
    options,
  }: {
    root: string;
    catalog: string;
    locales: string[];
    transpilePackages: string[];
    pseudoLocale: string | undefined;
    options: I18nOptions;
  },
): NextConfig {
  const loader: LoaderItem = {
    loader: LOADER,
    options: { sources: [{ directory: catalog }] },
  };
  const transpiled = [...new Set([...(config.transpilePackages ?? []), ...transpilePackages])];
  const aliases = config.turbopack?.resolveAlias;
  const param = options.localeParam ?? 'locale';

  if (!/^[A-Za-z_$][\w$]*$/.test(param)) {
    throw new Error(
      `@jobber-space/i18n-next: withI18n's \`localeParam\` is the name of a root param, the folder [${param}]: a name JavaScript takes.`,
    );
  }

  writeTypes(root, locales, param, config.distDir ?? '.next');

  // The pseudo-locale after the app's, as the compiler wrote its texts after theirs. Not among the
  // types: a page in it is for whoever builds the app.
  const appConfig: AppConfig = {
    locales: pseudoLocale && !locales.includes(pseudoLocale) ? [...locales, pseudoLocale] : locales,
    defaultLocale: locales[0] ?? '',
    localePrefix: options.localePrefix ?? 'always',
    localeCookieMaxAge: options.localeCookieMaxAge ?? defaultLocaleCookieMaxAge,
    localeParam: param,
    timeZone: options.timeZone,
  };
  const configFile = writeModule(path.join(catalog, 'config.mjs'), [
    `export default ${JSON.stringify(appConfig, null, 2)};`,
  ]);

  // Turbopack fails a build that imports a root param the app lacks, so the module that reads it is
  // written only for one the app has; without the folder, the package's stand-in says what to do.
  const rootLocale = hasRootParam(root, param)
    ? writeModule(path.join(catalog, 'root-locale.mjs'), [
        `export { ${param} as default } from 'next/root-params';`,
      ])
    : undefined;

  return {
    ...config,
    ...(transpiled.length > 0 && { transpilePackages: transpiled }),
    turbopack: {
      ...config.turbopack,
      resolveAlias: {
        // An alias the app gives itself wins.
        [APP_CONFIG]: aliasPath(root, configFile),
        // The server's translator reads the app's catalog by this name (./catalogs.ts).
        // Not checked: in `next dev` a first compile that failed hasn't written it yet.
        [CATALOGS]: aliasPath(root, path.join(catalog, 'catalogs', 'index.mjs')),
        ...(rootLocale && { [ROOT_LOCALE]: aliasPath(root, rootLocale) }),
        ...(existsSync(path.join(root, REQUEST_FILE)) && { [REQUEST]: `./${REQUEST_FILE}` }),
        ...aliases,
      },
      rules: withLoader(config.turbopack?.rules, loader),
    },
  };
}
