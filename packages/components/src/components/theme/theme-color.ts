/*
 * The colour of the browser's bar (`<meta name="theme-color">`): the phone's toolbar and
 * status bar, Safari's tab bar. It takes the colour at the top of the page, so the bar and
 * the page read as one surface, in the theme the page shows.
 *
 * The root layouts put it in Next's `viewport` for the first paint, by the system's scheme:
 * the values below, the same as themes/default.css (a <meta> can't read a CSS variable).
 * After hydration `ThemeColorSync` (beside the app's `Preferences`) writes the colour
 * the page really has: the theme chosen in the app, which may differ from the system's, and
 * the company's tint of the page.
 */

type SchemeColors = { light: string; dark: string };

/** The tops of the apps' pages, as themes/default.css has them. */
export const themeColors = {
  /** --surface-page: a page's background, grey in both schemes. */
  page: { light: '#f4f4f4', dark: '#181818' },
} as const satisfies Record<string, SchemeColors>;

/** Next's `viewport.themeColor` for a pair: one value per system scheme. */
export function viewportThemeColor({ light, dark }: SchemeColors) {
  return [
    { media: '(prefers-color-scheme: light)', color: light },
    { media: '(prefers-color-scheme: dark)', color: dark },
  ];
}
