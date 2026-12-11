import { normalizeColor } from './color.js';
import type { ParsedTheme, ThemeColors, ThemeSeeds } from './parse-theme.js';

/** A theme's custom properties, by name with their dashes: `{ '--seed-brand': '#0f766e' }`. */
export type ThemeVariables = Record<`--${string}`, string>;

/*
 * The selectors of theme.css's scheme, for <html>: the one chosen on it, or `system` while the
 * system prefers one. Only for a token a theme sets in one scheme alone: the other keeps the
 * kit's value, which a light-dark() of the app's can't name, so that token stays per scheme. A
 * token set for light alone must not reach the dark page, so light has selectors of its own too.
 */
const lightRoot = ":root:where(:not([data-color-scheme='dark'], [data-color-scheme='system']))";

const darkRoot = ":root:where([data-color-scheme='dark'])";

const systemRoot = ":root:where([data-color-scheme='system'])";

/** The variables every scheme shares: the seeds, roundness and density. */
function shared(theme: ParsedTheme): ThemeVariables {
  const variables: ThemeVariables = {};

  const seeds: ThemeSeeds = theme.mode === 'simple' ? { brand: theme.brand } : (theme.seeds ?? {});

  for (const [name, value] of Object.entries(seeds)) {
    const color = normalizeColor(value);

    if (color !== undefined) {
      variables[`--seed-${name}`] = color;
    }
  }

  for (const key of ['roundness', 'density'] as const) {
    const value = theme[key];

    if (typeof value === 'number' && Number.isFinite(value)) {
      variables[`--${key}`] = String(value);
    }
  }

  return variables;
}

function scheme(theme: ParsedTheme, name: 'light' | 'dark'): ThemeVariables {
  const variables: ThemeVariables = {};
  const colors: ThemeColors = (theme.mode === 'advanced' ? theme[name] : undefined) ?? {};

  for (const [token, value] of Object.entries(colors)) {
    // Checked again, so a theme cast to ParsedTheme by hand still writes nothing but colours.
    const color = normalizeColor(value);

    if (color !== undefined && /^[a-z\d-]+$/.test(token)) {
      variables[`--${token}`] = color;
    }
  }

  return variables;
}

function block(selector: string, variables: ThemeVariables, indent = '') {
  const lines = Object.entries(variables).map(([name, value]) => `${indent}  ${name}: ${value};`);

  return lines.length === 0 ? '' : `${indent}${selector} {\n${lines.join('\n')}\n${indent}}`;
}

function media(query: string, selector: string, variables: ThemeVariables) {
  const inner = block(selector, variables, '  ');

  return inner === '' ? '' : `@media (${query}) {\n${inner}\n}`;
}

/**
 * A theme as CSS text for a `<style>` in the page's `<head>`: a `:root` block with the seeds,
 * roundness, density and every token set in both schemes, as theme.css writes its own,
 * `light-dark(light, dark)`, which the browser resolves by `color-scheme`. A token set in one
 * scheme alone goes in a block of that scheme, by the scheme chosen on <html> or the system's.
 * Outside layers, so it beats the kit's `@layer theme` whatever the order of the stylesheets, and
 * the formulas compute the rest from it. Empty for an empty theme. It takes only what
 * `parseTheme` returned.
 *
 * ```tsx
 * <style id="theme">{themeToCss(parseTheme(await getTenantTheme()))}</style>
 * ```
 */
export function themeToCss(theme: ParsedTheme) {
  const lightColors = scheme(theme, 'light');
  const darkColors = scheme(theme, 'dark');
  const both: ThemeVariables = {};
  const light: ThemeVariables = {};
  const dark: ThemeVariables = {};

  for (const [name, value] of Object.entries(lightColors) as [`--${string}`, string][]) {
    const darkValue = darkColors[name];

    if (darkValue === undefined) {
      light[name] = value;
    } else {
      both[name] = `light-dark(${value}, ${darkValue})`;
    }
  }

  for (const [name, value] of Object.entries(darkColors) as [`--${string}`, string][]) {
    if (lightColors[name] === undefined) {
      dark[name] = value;
    }
  }

  return [
    block(':root', { ...shared(theme), ...both }),
    block(lightRoot, light),
    media('prefers-color-scheme: light', systemRoot, light),
    block(darkRoot, dark),
    media('prefers-color-scheme: dark', systemRoot, dark),
  ]
    .filter((part) => part !== '')
    .join('\n\n');
}

/**
 * A theme's variables for one scheme, for a preview's `style`: on an element with
 * `data-seed-scope`, the kit computes every colour inside it from them (`data-seed-scope="light"`
 * keeps it light on a dark page; `data-color-scheme="dark"` makes it dark on a light one).
 *
 * ```tsx
 * <div data-seed-scope="light" style={themeToStyle(theme, 'light')}>
 *   <Button>Preview</Button>
 * </div>
 * ```
 */
export function themeToStyle(theme: ParsedTheme, colorScheme: 'light' | 'dark'): ThemeVariables {
  return { ...shared(theme), ...scheme(theme, colorScheme) };
}
