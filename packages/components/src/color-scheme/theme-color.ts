/*
 * The colour of the browser's bar (`<meta name="theme-color">`): the phone's toolbar and
 * status bar, Safari's tab bar. It takes the colour at the top of the page, so the bar and
 * the page read as one surface, in the theme the page shows.
 *
 * The root layouts put it in Next's `viewport` for the first paint, by the system's scheme:
 * the app's own pair (a <meta> can't read a CSS variable).
 * After hydration `BrowserBarColor` (beside the app's `Preferences`) writes the colour
 * the page really has: the theme chosen in the app, which may differ from the system's, and
 * the company's tint of the page.
 */

/** One colour in each scheme. */
export type SchemeColors = { light: string; dark: string };

/**
 * Next's `viewport.themeColor` for a pair, the background of the app's page in each scheme: one
 * value per system scheme.
 *
 * ```ts
 * export const viewport: Viewport = {
 *   themeColor: viewportThemeColor({ light: '#fdf8f1', dark: '#1a1712' }),
 * };
 * ```
 */
export function viewportThemeColor({ light, dark }: SchemeColors) {
  return [
    { media: '(prefers-color-scheme: light)', color: light },
    { media: '(prefers-color-scheme: dark)', color: dark },
  ];
}
