import { generateColors } from './generate-colors.js';
import type { ColorScheme, GeneratedColors, SchemeColor } from './generate-colors.js';
import type { ParsedTheme } from './parse-theme.js';

/** A theme's custom properties, by name with their dashes: `{ '--bg-primary': '#0f766e' }`. */
export type ThemeVariables = Record<`--${string}`, string>;

/** Roundness and density: what a theme sets besides its colours. */
function shape(theme: ParsedTheme): ThemeVariables {
  const variables: ThemeVariables = {};

  for (const key of ['roundness', 'density'] as const) {
    const value = theme[key];

    if (typeof value === 'number' && Number.isFinite(value)) {
      variables[`--${key}`] = String(value);
    }
  }

  return variables;
}

/** Every token of the colours, by its name, without the tones. */
function tokens(colors: GeneratedColors) {
  const entries: [string, SchemeColor][] = [];

  for (const [group, values] of Object.entries(colors)) {
    if (group !== 'tones') {
      entries.push(...Object.entries(values as Record<string, SchemeColor>));
    }
  }

  return entries;
}

/** One value for both schemes: the browser picks its side by `color-scheme`. */
function both({ light, dark }: SchemeColor) {
  return light === dark ? light : `light-dark(${light}, ${dark})`;
}

function block(selector: string, variables: ThemeVariables) {
  const lines = Object.entries(variables).map(([name, value]) => `  ${name}: ${value};`);

  return lines.length === 0 ? '' : `${selector} {\n${lines.join('\n')}\n}`;
}

let kitColors: Map<string, string> | undefined;

/** The kit's own colours, as themes/default.css holds them, to leave out what a theme keeps. */
function kit() {
  kitColors ??= new Map(tokens(generateColors()).map(([name, value]) => [name, both(value)]));

  return kitColors;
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
 */
export function themeToCss(theme: ParsedTheme) {
  const colors = generateColors(theme);
  const variables: ThemeVariables = shape(theme);

  for (const [name, value] of tokens(colors)) {
    const css = both(value);

    if (kit().get(name) !== css) {
      variables[`--${name}`] = css;
    }
  }

  const tones = Object.entries(colors.tones).map(([name, values]) =>
    block(
      `[data-tone='${name}']`,
      Object.fromEntries(
        Object.entries(values).map(([part, value]) => [`--tone-${part}`, both(value)]),
      ),
    ),
  );

  return [block(':root,\n[data-color-scheme]', variables), ...tones]
    .filter((part) => part !== '')
    .join('\n\n');
}

/**
 * A theme's variables for one scheme, for a preview's `style`: every colour, so the element shows
 * the theme whatever the page's own is, with its roundness and density. On an element whose
 * `data-color-scheme` is the same scheme, which makes it a scope: `light` keeps it light on a dark
 * page, `dark` makes it dark on a light one. An app's own tones need their rules (`themeToCss`): a
 * `style` can't hold them.
 *
 * ```tsx
 * <div data-color-scheme="light" style={themeToStyle(theme, 'light')}>
 *   <Button>Preview</Button>
 * </div>
 * ```
 */
export function themeToStyle(theme: ParsedTheme, colorScheme: ColorScheme): ThemeVariables {
  const variables: ThemeVariables = shape(theme);

  for (const [name, value] of tokens(generateColors(theme))) {
    variables[`--${name}`] = value[colorScheme];
  }

  return variables;
}
