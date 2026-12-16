/*
 * A theme's values as CSS text: what themeToCss writes for a tenant and `jobber-theme` for an app.
 * Inside the package only.
 */
import type { SchemeColor } from './generate-colors.js';
import type { ResolvedTheme, TokenValue } from './resolve-theme.js';

/** A theme's custom properties, by name with their dashes: `{ '--bg-primary': '#0f766e' }`. */
export type ThemeVariables = Record<`--${string}`, string>;

/** Where the kit declares its colours and what it computes: the page, and the scopes inside it. */
export const scopes = ':root,\n[data-color-scheme]';

/** One value for both schemes: the browser picks its side by `color-scheme`. */
export function both(value: string | SchemeColor) {
  if (typeof value === 'string') {
    return value;
  }

  return value.light === value.dark ? value.light : `light-dark(${value.light}, ${value.dark})`;
}

/** A rule, or nothing for no declarations. */
export function block(selector: string, variables: ThemeVariables) {
  const lines = Object.entries(variables).map(([name, value]) => `  ${name}: ${value};`);

  return lines.length === 0 ? '' : `${selector} {\n${lines.join('\n')}\n}`;
}

/** Rules one after another, the empty ones left out. */
export function rules(parts: readonly string[]) {
  return parts.filter((part) => part !== '').join('\n\n');
}

/** Roundness and density: what a theme sets besides its colours. */
export function shape(theme: { roundness?: number; density?: number }): ThemeVariables {
  const variables: ThemeVariables = {};

  for (const key of ['roundness', 'density'] as const) {
    const value = theme[key];

    if (typeof value === 'number' && Number.isFinite(value)) {
      variables[`--${key}`] = String(value);
    }
  }

  return variables;
}

/** The variables that differ from what is there before. */
function changed(
  values: ReadonlyMap<string, TokenValue>,
  before: ReadonlyMap<string, TokenValue> | undefined,
  prefix: `--${string}`,
) {
  const variables: ThemeVariables = {};

  for (const [name, value] of values) {
    const earlier = before?.get(name);

    if (earlier === undefined || both(earlier) !== both(value)) {
      variables[`${prefix}${name}`] = both(value);
    }
  }

  return variables;
}

/** Every token that differs from what is under it. */
export function changedTokens(theme: ResolvedTheme, before: ResolvedTheme) {
  return changed(theme.values, before.values, '--');
}

/** A `[data-tone='…']` rule for each tone of an app's own that differs from what is under it. */
export function changedTones(theme: ResolvedTheme, before: ResolvedTheme) {
  return [...theme.tones].map(([name, values]) => {
    const variables = changed(values, before.tones.get(name), '--tone-');

    return block(`[data-tone='${name}']`, variables);
  });
}
