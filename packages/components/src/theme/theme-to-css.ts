import type { AppTheme } from './define-theme.js';
import type { ColorScheme, SchemeColor } from './generate-colors.js';
import type { ParsedTheme } from './parse-theme.js';
import { resolveTheme } from './resolve-theme.js';

/** A theme's custom properties, by name with their dashes: `{ '--bg-primary': '#0f766e' }`. */
export type ThemeVariables = Record<`--${string}`, string>;

/** What `themeToCss` and `themeToStyle` take besides the theme. */
export interface ThemeOptions {
  /**
   * The app's own theme (`defineTheme`), which the page already has from `jobber-theme`: a user's
   * or a tenant's is laid over it, and the app's own tokens follow.
   */
  base?: AppTheme | undefined;
}

/** Roundness and density: what a theme sets besides its colours. */
function shape(theme: ParsedTheme | AppTheme): ThemeVariables {
  const variables: ThemeVariables = {};

  for (const key of ['roundness', 'density'] as const) {
    const value = theme[key];

    if (typeof value === 'number' && Number.isFinite(value)) {
      variables[`--${key}`] = String(value);
    }
  }

  return variables;
}

/** One value for both schemes: the browser picks its side by `color-scheme`. */
function both(value: string | SchemeColor) {
  if (typeof value === 'string') {
    return value;
  }

  return value.light === value.dark ? value.light : `light-dark(${value.light}, ${value.dark})`;
}

function block(selector: string, variables: ThemeVariables) {
  const lines = Object.entries(variables).map(([name, value]) => `  ${name}: ${value};`);

  return lines.length === 0 ? '' : `${selector} {\n${lines.join('\n')}\n}`;
}

/** The tokens as CSS writes them. */
function written(values: ReadonlyMap<string, string | SchemeColor>) {
  return new Map([...values].map(([name, value]) => [name, both(value)]));
}

let kitValues: Map<string, string> | undefined;

/** The kit's own colours, as themes/default.css holds them, to leave out what a theme keeps. */
function kit() {
  kitValues ??= written(resolveTheme({ mode: 'advanced' }));

  return kitValues;
}

const baseValues = new WeakMap<AppTheme, Map<string, string>>();

/** What the page has before the theme: the app's tokens, or the kit's without one. */
function under(base: AppTheme | undefined) {
  if (base === undefined) {
    return kit();
  }

  const values = baseValues.get(base) ?? written(resolveTheme({ mode: 'advanced' }, base));

  baseValues.set(base, values);

  return values;
}

/** The theme's shape and every token that differs from what is under it. */
function changes(
  variables: ThemeVariables,
  values: ReadonlyMap<string, string>,
  before: ReadonlyMap<string, string>,
) {
  for (const [name, value] of values) {
    if (before.get(name) !== value) {
      variables[`--${name}`] = value;
    }
  }

  // Where the kit declares its colours: the page, and the scopes inside it.
  return block(':root,\n[data-color-scheme]', variables);
}

/** An app's theme as `jobber-theme` writes it: what differs from the kit's, and its own tokens. */
export function appThemeToCss(theme: AppTheme) {
  return changes(shape(theme), under(theme), kit());
}

/**
 * A theme as CSS text for a `<style>` in the page's `<head>`: every colour `generateColors`
 * computes from it that differs from the kit's, one `light-dark(light, dark)` each, which the
 * browser resolves by `color-scheme`, with its roundness and density. On `:root` and on the scopes
 * (`[data-color-scheme]`), where the kit declares its colours, and outside layers, so it beats the
 * kit's `@layer theme` whatever the order of the stylesheets. Empty for an empty theme. It takes
 * only what `parseTheme` returned.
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
  return changes(shape(theme), written(resolveTheme(theme, base)), under(base));
}

/**
 * A theme's variables for one scheme, for a preview's `style`: every colour, so the element shows
 * the theme whatever the page's own is, with its roundness and density. On an element whose
 * `data-color-scheme` is the same scheme, which makes it a scope: `light` keeps it light on a dark
 * page, `dark` makes it dark on a light one. With the app's theme as `base`, the app's own tokens
 * too.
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

  for (const [name, value] of resolveTheme(theme, base)) {
    variables[`--${name}`] = typeof value === 'string' ? value : value[colorScheme];
  }

  return variables;
}
