import { localeCookieName } from './locale-names.js';
import type { Locale } from './locales-of-app.js';

/*
 * The addresses of the app's links, redirects and router calls: a page's template from the
 * app's routes (Next's AppRoutes) with its params and query, in a locale, its prefix always
 * there, the default locale's too: the app's proxy.ts (./routing.ts) serves a prefixed address
 * and redirects any other. ./navigation.ts and ./navigation-client.ts wrap next/link, the
 * router and redirect with it, and the app's src/i18n/navigation.ts binds
 * the types to its pages; nothing here imports Next or React.
 */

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
type PathParams<Pathname> = Pathname extends `${string}[${string}`
  ? {
      [Key in ReadFrom<Pathname>[number] as ParamName<Key>]: Key extends `[...${string}`
        ? ParamValue[] | undefined
        : Key extends `...${string}`
          ? ParamValue[]
          : ParamValue;
    }
  : never;

type QueryValue = string | number | boolean | bigint | null | undefined;

/** A link's query: `{ page: 2, status: ['DRAFT', 'PUBLISHED'] }`. */
type QueryParams = Record<string, QueryValue | readonly QueryValue[]>;

type HrefOf<Pathname, Other> = Pathname extends `${string}[[...${string}`
  ? Pathname | ({ pathname: Pathname; params?: PathParams<Pathname> } & Other)
  : Pathname extends `${string}[${string}`
    ? { pathname: Pathname; params: PathParams<Pathname> } & Other
    : Pathname | ({ pathname: Pathname } & Other);

/** Where a redirect or router call can go: a page without params, or one with params and query. */
export type Href<Pathname extends string> = HrefOf<Pathname, { query?: QueryParams }>;

/** Where a link can go: an Href, and a fragment (`#item-analysis`). */
export type LinkHref<Pathname extends string> = HrefOf<
  Pathname,
  { query?: QueryParams; hash?: string }
>;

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

/** The locale's prefix, every locale's: `/ro/tests`, `/ru/tests`. */
function withPrefix(path: string, locale: Locale): string {
  if (!isLocalizable(path)) {
    return path;
  }

  // The root is the prefix alone: `/ro`, `/ru?x=1`, not `/ru/`.
  return `/${locale}${/^\/(\?.*)?$/.test(path) ? path.slice(1) : path}`;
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
 * `/ru/tests/0b5c…?tab=results`, in ro `/ro/tests/0b5c…?tab=results`.
 */
export function localizedPath({ href, locale }: { href: AnyHref; locale: Locale }): string {
  return withPrefix(templatePath(href), locale);
}

/**
 * The locale's cookie, as the proxy writes and reads it (./routing.ts): a session cookie for the
 * whole site, `SameSite=Lax`. Written by a switch of the language in the browser, since the
 * router may answer the new address from its cache without asking the server.
 */
export function localeCookie(locale: Locale): string {
  return `${localeCookieName}=${locale};sameSite=lax;path=/;`;
}
