import { block, changedTokens, changedTones, rules, scopes, shape } from './css-text.js';
import type { ThemeVariables } from './css-text.js';
import type { AppTheme } from './define-theme.js';
import type { ColorScheme } from './generate-colors.js';
import type { ParsedTheme } from './parse-theme.js';
import { resolveTheme } from './resolve-theme.js';
import type { ResolvedTheme } from './resolve-theme.js';

export type { ThemeVariables } from './css-text.js';

/** What `themeToCss` and `themeToStyle` take besides the theme. */
export interface ThemeOptions {
  /**
   * The app's own theme (`defineTheme`), which the page already has from `jobber-theme`: a user's
   * or a tenant's is laid over it, and the app's own tokens follow.
   */
  base?: AppTheme | undefined;
}

let kitTheme: ResolvedTheme | undefined;

/** The kit's own colours, as themes/default.css holds them, to leave out what a theme keeps. */
function kit() {
  kitTheme ??= resolveTheme({ mode: 'advanced' });

  return kitTheme;
}

const baseThemes = new WeakMap<AppTheme, ResolvedTheme>();

/** What the page has before the theme: the app's tokens, or the kit's without one. */
export function under(base?: AppTheme) {
  if (base === undefined) {
    return kit();
  }

  const resolved = baseThemes.get(base) ?? resolveTheme({ mode: 'advanced' }, base);

  baseThemes.set(base, resolved);

  return resolved;
}

/**
 * A theme as CSS text for a `<style>` in the page's `<head>`: every colour `generateColors`
 * computes from it that differs from the kit's, one `light-dark(light, dark)` each, which the
 * browser resolves by `color-scheme`, with its roundness and density; and a `[data-tone='…']`
 * rule for each tone of the app's own. On `:root` and on the scopes (`[data-color-scheme]`), where
 * the kit declares its colours, and outside layers, so it beats the kit's `@layer theme` whatever
 * the order of the stylesheets. Empty for an empty theme. It takes only what `parseTheme` returned.
 *
 * ```tsx
 * <style id="theme">{themeToCss(parseTheme(await getTenantTheme()))}</style>
 * ```
 *
 * In an app with a theme of its own (`theme.config.ts`), that theme is the `base`: without it a
 * tenant's colour that happens to be the kit's is left out, and the page keeps the app's.
 *
 * ```tsx
 * <style id="theme">{themeToCss(parseTheme(await getTenantTheme()), { base: theme })}</style>
 * ```
 */
export function themeToCss(theme: ParsedTheme, { base }: ThemeOptions = {}) {
  const resolved = resolveTheme(theme, base);
  const before = under(base);

  return rules([
    block(scopes, { ...shape(theme), ...changedTokens(resolved, before) }),
    ...changedTones(resolved, before),
  ]);
}

/**
 * A theme's variables for one scheme, for a preview's `style`: every colour, so the element shows
 * the theme whatever the page's own is, with its roundness and density. On an element whose
 * `data-color-scheme` is the same scheme, which makes it a scope: `light` keeps it light on a dark
 * page, `dark` makes it dark on a light one. With the app's theme as `base`, the app's own tokens
 * too. An app's own tones need their rules (`themeToCss`): a `style` can't hold them.
 *
 * ```tsx
 * <div data-color-scheme="light" style={themeToStyle(theme, 'light')}>
 *   <Button>Preview</Button>
 * </div>
 * ```
 */
export function themeToStyle(
  theme: ParsedTheme,
  colorScheme: ColorScheme,
  { base }: ThemeOptions = {},
): ThemeVariables {
  const variables: ThemeVariables = {
    ...(base === undefined ? {} : shape(base)),
    ...shape(theme),
  };

  for (const [name, value] of resolveTheme(theme, base).values) {
    variables[`--${name}`] = typeof value === 'string' ? value : value[colorScheme];
  }

  return variables;
}
