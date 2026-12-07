'use client';

import NextLink from 'next/link';
import { usePathname, useRouter as useNextRouter } from 'next/navigation';
import { createElement, useMemo } from 'react';
import type { ComponentProps, ReactNode } from 'react';

import { localizedPath } from './app-path.js';
import { useLocale } from './client.js';
import { isLocale, localeCookieMaxAge } from './locales-of-app.js';
import { isLocalizable, localeCookie } from './localized-path.js';
import type { AnyHref } from './localized-path.js';

/*
 * The client half of ./navigation.ts: next/link and Next's router with an href in the page's
 * locale, and the address without it. A client module, so that a server component renders the
 * link as one too and the browser builds the same address. The hrefs are any here; the app's
 * src/i18n/navigation.ts binds them to its pages (`createNavigation<Pathname>()`).
 */

// Next's router types, by what next/navigation's public hook returns: their module of origin
// (next/dist/…) is Next's own, not an export it keeps.
type AppRouterInstance = ReturnType<typeof useNextRouter>;
type NavigateOptions = NonNullable<Parameters<AppRouterInstance['push']>[1]>;
type PrefetchOptions = NonNullable<Parameters<AppRouterInstance['prefetch']>[1]>;

/** next/link's props with an href of the app's pages instead of its own. */
export type LinkProps<H = AnyHref> = Omit<ComponentProps<typeof NextLink>, 'href' | 'locale'> & {
  href: H;
};

/**
 * next/link to a page in the current locale: the template's address with its prefix; the
 * query and fragment of an object go to next/link as they are, which writes them.
 */
export function Link({ href, ...props }: LinkProps): ReactNode {
  const locale = useLocale();

  if (typeof href === 'string') {
    return createElement(NextLink, { ...props, href: localizedPath({ href, locale }) });
  }

  // The query and fragment as next/link takes them: it writes the query with String() too.
  const { pathname, params, ...url } = href as {
    pathname: string;
    params?: Record<string, unknown>;
  };
  const path = isLocalizable(pathname)
    ? localizedPath({ href: { pathname, params }, locale })
    : pathname;

  return createElement(NextLink, { ...props, href: { ...url, pathname: path } });
}

/** `locale`: the page in another language (a language switch). */
type WithLocale<Options> = Options & { locale?: string };

/** Next's router whose `push`, `replace` and `prefetch` take an href of the app's pages. */
export type Router<H = AnyHref> = Omit<AppRouterInstance, 'push' | 'replace' | 'prefetch'> & {
  push(href: H, options?: WithLocale<NavigateOptions>): void;
  replace(href: H, options?: WithLocale<NavigateOptions>): void;
  prefetch(href: H, options?: WithLocale<PrefetchOptions>): void;
};

/**
 * Next's router with typed hrefs: `push`, `replace` and `prefetch` go to the page in the
 * current locale, or in `options.locale` (a language switch), which also writes the locale's
 * cookie: the router may answer from its cache without asking the server, whose proxy would
 * write it.
 */
export function useRouter(): Router {
  const router = useNextRouter();
  const current = useLocale();

  return useMemo(() => {
    function to<O extends object>(
      navigate: (href: string, options?: O) => void,
    ): (href: AnyHref, options?: O & { locale?: string }) => void {
      return (href, options) => {
        const { locale: next, ...rest } = options ?? ({} as O & { locale?: string });
        const locale = next !== undefined && isLocale(next) ? next : current;
        const path = localizedPath({ href, locale });

        if (next !== undefined && next !== current && isLocale(next)) {
          document.cookie = localeCookie(next, localeCookieMaxAge);
        }

        if (Object.keys(rest).length > 0) {
          navigate(path, rest as O);
        } else {
          navigate(path);
        }
      };
    }

    return {
      ...router,
      // Next's router declares these as methods: each is called on it, not taken off it.
      push: to((href, options?: Parameters<typeof router.push>[1]) => router.push(href, options)),
      replace: to((href, options?: Parameters<typeof router.replace>[1]) =>
        router.replace(href, options),
      ),
      prefetch: to((href, options?: Parameters<typeof router.prefetch>[1]) =>
        router.prefetch(href, options),
      ),
    };
  }, [current, router]);
}

/**
 * The address in the browser without the locale, `/tests/0b5c…`. For a link back to
 * this exact page (sign-in's `next`), for the same page in another language (the
 * language menu) and for finding it in the navigation.
 */
export function useCurrentPath(): string {
  const pathname = usePathname();
  const prefix = `/${useLocale()}`;

  if (pathname === prefix) {
    return '/';
  }

  return pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : pathname;
}
