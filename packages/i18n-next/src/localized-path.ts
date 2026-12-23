import { defaultLocaleCookieMaxAge, localeCookieName } from './locale-names.js';
import type { Locale, LocalePrefix, Register } from './locales.js';

/*
 * The addresses of the app's links, redirects and router calls: a page's template from the
 * app's routes (Next's AppRoutes) with its params and query, in a locale, its prefix always
 * there, the default locale's too: the app's proxy.ts (./routing.ts) serves a prefixed address
 * and redirects any other. ./navigation.ts and ./navigation-client.ts wrap next/link, the
 * router and redirect with it, and the app's src/generated/i18n.ts gives
 * the types its pages (`Register`); nothing here imports Next or React.
 */

/** The app's routes, Next's `AppRoutes`, as `withI18n` registers them; any string without. */
type AppRoutes = Register extends { routes: infer Routes extends string } ? Routes : string;

/** The root param of the app's locale, as `withI18n` registers it. */
type AppParam = Register extends { localeParam: infer Param extends string } ? Param : 'locale';

type ParamValue = string | number | boolean;

type ReadFrom<Path> = Path extends `${string}[${infer Rest}` ? ReadUntil<Rest> : [];
type ReadUntil<Path> = Path extends `${infer Match}]${infer Rest}`
  ? [Match, ...ReadFrom<Rest>]
  : [];
type ParamName<Key> = Key extends `[...${infer Name}`
  ? Name
  : Key extends `...${infer Name}`
    ? Name
    : Key;

/** A template's params: `[testId]` a value, `[...slug]` a list, `[[...slug]]` an optional list. */
type PathParams<Template> = Template extends `${string}[${string}`
  ? {
      [Key in ReadFrom<Template>[number] as ParamName<Key>]: Key extends `[...${string}`
        ? ParamValue[] | undefined
        : Key extends `...${string}`
          ? ParamValue[]
          : ParamValue;
    }
  : never;

type QueryValue = string | number | boolean | bigint | null | undefined;

/** A link's query: `{ page: 2, status: ['DRAFT', 'PUBLISHED'] }`. */
type QueryParams = Record<string, QueryValue | readonly QueryValue[]>;

type HrefOf<Template, Other> = Template extends `${string}[[...${string}`
  ? Template | ({ pathname: Template; params?: PathParams<Template> } & Other)
  : Template extends `${string}[${string}`
    ? { pathname: Template; params: PathParams<Template> } & Other
    : Template | ({ pathname: Template } & Other);

/**
 * A route of Next's `AppRoutes` without its locale, the root param `Param`: `/[locale]/orders` is
 * `/orders`, `/[locale]` is `/`.
 */
type WithoutLocale<Route extends string, Param extends string> = Route extends `/[${Param}]`
  ? '/'
  : Route extends `/[${Param}]${infer Rest extends `/${string}`}`
    ? Rest
    : Route;

/**
 * The app's pages from Next's `AppRoutes` (`.next/types/routes.d.ts`), as its links name them:
 * without the locale's root param (`/[locale]`, or `Param`'s), and without a catch-all
 * `[...rest]`, the page that answers an address no other page has, which no link goes to. An
 * optional catch-all, `[[...slug]]`, stays. A route already without its locale is taken as it is.
 */
export type Pathname<
  Routes extends string = AppRoutes,
  Param extends string = AppParam,
> = Routes extends `${string}/[...${string}` ? never : WithoutLocale<Routes, Param>;

/** The app's pages without params: an href that is the page's pathname alone. */
export type StaticPathname<
  Routes extends string = AppRoutes,
  Param extends string = AppParam,
> = Exclude<Pathname<Routes, Param>, `${string}[${string}`>;

declare const localPathBrand: unique symbol;

/**
 * A path of this site that `localPath()` checked (a sign-in's `?next=`): an href of any of the
 * app's links, redirects and router calls, though it isn't one of its templates.
 */
export type LocalPath = string & { readonly [localPathBrand]: true };

/**
 * Where a redirect or router call can go: a page without params, one with params and query, or a
 * checked local path. The pages are the app's (`Register`), or those of `Routes`, whose locale is the
 * root param `Param`.
 */
export type Href<
  Routes extends string = AppRoutes,
  Param extends string = AppParam,
> = string extends Routes
  ? AnyHref
  : HrefOf<Pathname<Routes, Param>, { query?: QueryParams }> | LocalPath;

/** Where a link can go: an Href, and a fragment (`#item-analysis`). */
export type LinkHref<
  Routes extends string = AppRoutes,
  Param extends string = AppParam,
> = string extends Routes
  ? AnyHref
  : HrefOf<Pathname<Routes, Param>, { query?: QueryParams; hash?: string }> | LocalPath;

/** Any href at run time: a string, or a template with its params and query. */
export type AnyHref =
  | string
  | {
      pathname: string;
      params?: Record<string, unknown> | undefined;
      query?: QueryParams | undefined;
      hash?: string | undefined;
    };

/** An address with a protocol (`https:`, `mailto:`) or a relative one is left as it is. */
export function isLocalizable(pathname: string): boolean {
  return pathname.startsWith('/') && !/^[a-z]+:/i.test(pathname);
}

/** No trailing slash but on the root, the fragment kept: `/tests/` is `/tests`. */
function withoutTrailingSlash(pathname: string): string {
  const [path = '', ...hashParts] = pathname.split('#');
  const hash = hashParts.join('#');
  const normalized = path !== '/' && path.endsWith('/') ? path.slice(0, -1) : path;

  return hash ? `${normalized}#${hash}` : normalized;
}

/**
 * A template with its params: `/tests/[testId]` and `{ testId }` is `/tests/0b5c…`. A value is
 * written as it is, `/` included, then the path encoded as `new URL()` does (non-ASCII,
 * spaces), never twice. A param the template names and the href lacks throws in development.
 * An address that isn't a template (a checked local path with its query, a showcase page with
 * its fragment) goes through as it is.
 */
function compile(pathname: string, params: Record<string, unknown> | undefined): string {
  if (!pathname.includes('[')) {
    return withoutTrailingSlash(pathname);
  }

  let compiled = pathname;

  for (const [key, value] of Object.entries(params ?? {})) {
    compiled = Array.isArray(value)
      ? compiled.replace(new RegExp(`(\\[)?\\[...${key}\\](\\])?`, 'g'), () =>
          value.map(String).join('/'),
        )
      : compiled.replace(new RegExp(`\\[${key}\\]`, 'g'), () => String(value));
  }

  // An optional catch-all without its params is no segment at all.
  compiled = compiled.replace(/\[\[\.\.\..+\]\]/g, '');

  // Development only, as next-intl: in production the template stays in the address.
  if (compiled.includes('[') && process.env['NODE_ENV'] !== 'production') {
    throw new Error(
      `Insufficient params for the pathname.\nTemplate: ${pathname}\nParams: ${JSON.stringify(params)}`,
    );
  }

  return withoutTrailingSlash(new URL(compiled, 'http://l').pathname);
}

/** `?page=2&status=DRAFT&status=PUBLISHED`; a list repeats its key, a value is written with String(). */
function search(query: QueryParams): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      for (const item of value as readonly QueryValue[]) {
        params.append(key, String(item));
      }
    } else {
      params.set(key, String(value));
    }
  }

  return `?${params.toString()}`;
}

/**
 * How the app's addresses write their locale (`withI18n`): with `as-needed`, the default
 * locale's address has no prefix. Without it, every locale's has one.
 */
export interface LocalePrefixing {
  localePrefix: LocalePrefix;
  defaultLocale: string;
}

/** The locale's prefix, every locale's (`/ro/tests`, `/ru/tests`), but the default one's with `as-needed`. */
function withPrefix(path: string, locale: Locale, prefixing: LocalePrefixing | undefined): string {
  if (
    !isLocalizable(path) ||
    (prefixing?.localePrefix === 'as-needed' && locale === prefixing.defaultLocale)
  ) {
    return path;
  }

  // The root is the prefix alone: `/ro`, `/ru?x=1`, not `/ru/`.
  return `/${locale}${/^\/(\?.*)?$/.test(path) ? path.slice(1) : path}`;
}

/** A page's address without its locale's prefix: `/ru/tests` is `/tests`, `/ru` is `/`. */
export function pathWithoutLocale(pathname: string, locale: Locale): string {
  const prefix = `/${locale}`;

  if (pathname === prefix) {
    return '/';
  }

  return pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : pathname;
}

/**
 * The template's address without the locale, with the query: what a link's `pathname` is
 * before its prefix. A string href is taken as it is.
 */
function templatePath(href: AnyHref): string {
  if (typeof href === 'string') {
    return compile(href, undefined);
  }

  const path = compile(href.pathname, href.params);

  return href.query ? `${path}${search(href.query)}` : path;
}

/**
 * An href's address in `locale`: `{ pathname: '/tests/[testId]', params, query }` in ru is
 * `/ru/tests/0b5c…?tab=results`, in ro `/ro/tests/0b5c…?tab=results`; in the default locale with
 * `as-needed` (`prefixing`), `/tests/0b5c…?tab=results`.
 */
export function localizedPath(
  { href, locale }: { href: AnyHref; locale: Locale },
  prefixing?: LocalePrefixing,
): string {
  return withPrefix(templatePath(href), locale, prefixing);
}

/** What `localPath()` refuses besides the rest: paths of the app's own (`/admin`, a RegExp). */
export interface LocalPathOptions {
  /**
   * A string is a path and all below it (`/admin` is `/admin` and `/admin/users`, not
   * `/administration`); a RegExp is tested on the path, decoded.
   */
  except?: readonly (string | RegExp)[];
}

// The origin a path is resolved against: any will do, a path that leaves it isn't local.
const ORIGIN = 'http://local.invalid';

// Next's own addresses, never a page to go back to.
const RESERVED = ['api', '_next'];

/** Whether `value` has a C0 control character or DEL, which a browser drops from a URL or stops at. */
function hasControlCharacter(value: string): boolean {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);

    if (code < 0x20 || code === 0x7f) {
      return true;
    }
  }

  return false;
}

/** Whether `path` is `prefix` or below it, segment by segment. */
function isUnder(path: string, prefix: string): boolean {
  const base = prefix.endsWith('/') ? prefix.slice(0, -1) : prefix;

  return path === base || path.startsWith(`${base}/`);
}

/**
 * A path a request names to go to later (a sign-in's `?next=`), if it is safe to: a path of
 * this site, which starts with one `/` and stays on this origin once resolved (`//evil.com`,
 * `/\evil.com` and `/<TAB>/evil.com` don't: a browser reads them as another host), isn't Next's
 * own (`/api`, `/_next`) nor one of `except`, carries no locale (the redirect adds the one it
 * goes to) and no `[` (it would be read as a template). The path comes back resolved, as a browser
 * would go to it; `undefined` when it isn't safe.
 */
export function checkLocalPath(
  value: unknown,
  locales: readonly string[],
  { except = [] }: LocalPathOptions = {},
): LocalPath | undefined {
  // A control character or a backslash is read differently by a browser and by a server.
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    hasControlCharacter(value) ||
    /[\\[]|%5b/i.test(value)
  ) {
    return undefined;
  }

  let url: URL;
  let path: string;

  try {
    url = new URL(value, ORIGIN);
    path = decodeURIComponent(url.pathname);
  } catch {
    return undefined;
  }

  const first = (path.split('/')[1] ?? '').toLowerCase();
  const refused =
    url.origin !== ORIGIN ||
    path.startsWith('//') ||
    path.includes('\\') ||
    RESERVED.includes(first) ||
    locales.some((locale) => locale.toLowerCase() === first) ||
    except.some((pattern) =>
      typeof pattern === 'string' ? isUnder(path, pattern) : new RegExp(pattern).test(path),
    );

  return refused ? undefined : (`${url.pathname}${url.search}${url.hash}` as LocalPath);
}

/**
 * The locale's cookie, as the proxy writes and reads it (./routing.ts): for the whole site,
 * `SameSite=Lax`, kept `maxAge` seconds (a year by default) or, with `'session'`, until the
 * browser closes. Written by a switch of the language in the browser, since the router may
 * answer the new address from its cache without asking the server.
 */
export function localeCookie(
  locale: Locale,
  maxAge: number | 'session' = defaultLocaleCookieMaxAge,
): string {
  const kept = maxAge === 'session' ? '' : `max-age=${maxAge};`;

  return `${localeCookieName}=${locale};${kept}sameSite=lax;path=/;`;
}
