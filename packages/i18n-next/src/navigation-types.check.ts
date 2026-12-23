import type { Href, LinkHref, LocalPath, Pathname, StaticPathname } from './localized-path.js';

// What the hrefs make of Next's generated `AppRoutes`. A type check alone.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

type AppRoutes =
  | '/[locale]'
  | '/[locale]/orders'
  | '/[locale]/orders/[orderId]'
  | '/[locale]/docs/[[...slug]]'
  | '/[locale]/[...rest]'
  | '/[locale]/orders/[...rest]';

// The locale left out, the catch-alls too; the optional catch-all stays.
true satisfies Same<
  Pathname<AppRoutes>,
  '/' | '/orders' | '/orders/[orderId]' | '/docs/[[...slug]]'
>;

true satisfies Same<StaticPathname<AppRoutes>, '/' | '/orders'>;

// A root param of another name, `app/[lang]`.
true satisfies Same<
  Pathname<'/[lang]' | '/[lang]/orders/[orderId]' | '/[lang]/[...rest]', 'lang'>,
  '/' | '/orders/[orderId]'
>;

'/' satisfies Href<'/[lang]' | '/[lang]/orders', 'lang'>;

// @ts-expect-error The root param is named: `[lang]` isn't `[locale]`.
'/' satisfies Href<'/[lang]' | '/[lang]/orders'>;

// Pages already without their locale are taken as they are.
true satisfies Same<Pathname<'/' | '/orders'>, '/' | '/orders'>;

'/orders' satisfies Href<AppRoutes>;

({ pathname: '/orders/[orderId]', params: { orderId: 'a1' } }) satisfies Href<AppRoutes>;

({ pathname: '/orders', hash: 'top' }) satisfies LinkHref<AppRoutes>;

'/x' as LocalPath satisfies Href<AppRoutes>;

// @ts-expect-error The locale is the navigation's, not the href's.
'/[locale]/orders' satisfies Href<AppRoutes>;

// @ts-expect-error The catch-all is no page to go to.
'/[...rest]' satisfies Href<AppRoutes>;

// @ts-expect-error A page with params is an object with them.
'/orders/[orderId]' satisfies Href<AppRoutes>;

// @ts-expect-error A string that `localPath()` didn't check.
'/somewhere' satisfies Href<AppRoutes>;

// With no app's types (`Register` is empty here), any href goes.
'/somewhere' satisfies Href;

// @ts-expect-error A path is a string or an object.
42 satisfies LinkHref;
