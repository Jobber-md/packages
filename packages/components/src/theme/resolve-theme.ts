/*
 * A theme over another: a tenant's over the app's (`defineTheme`), the app's over the kit's. Inside
 * the package only: themeToCss and themeToStyle write what this gives, and so does `jobber-theme`.
 */
import { colorTokens } from './color-tokens.js';
import { normalizeColor } from './color.js';
import type { AppTheme } from './define-theme.js';
import { defaultSeeds, generateColors } from './generate-colors.js';
import type { ColorScheme, SchemeColor } from './generate-colors.js';
import type { Theme, ThemeColors, ThemeSeeds } from './parse-theme.js';
import { tokenProblem } from './token-value.js';

type AdvancedTheme = Extract<Theme, { mode: 'advanced' }>;

/** A token's value: one for both schemes, or a colour for each. */
export type TokenValue = string | SchemeColor;

/** A theme worked out: every token, and the app's own tones, by their names without dashes. */
export interface ResolvedTheme {
  values: ReadonlyMap<string, TokenValue>;
  tones: ReadonlyMap<string, ReadonlyMap<string, TokenValue>>;
}

const dependsOn: ReadonlyMap<string, readonly string[]> = new Map(
  colorTokens.map((info) => [info.name, info.dependsOn]),
);

/** Whether a token is computed from one of the given, directly or through others. */
function computedFrom(token: string, changed: ReadonlySet<string>): boolean {
  return (dependsOn.get(token) ?? []).some(
    (source) => changed.has(source) || computedFrom(source, changed),
  );
}

function seedsOf(theme: Theme): ThemeSeeds {
  return theme.mode === 'simple' ? { brand: theme.brand } : (theme.seeds ?? {});
}

/**
 * The theme over the app's. A colour the app set by hand gives way where the theme changes what it
 * is computed from: an app's own `bg-primary` would hide a tenant's brand.
 */
function over(theme: Theme, base: AppTheme): AdvancedTheme {
  const seeds = seedsOf(theme);
  const changedSeeds = Object.entries(seeds)
    .filter(([name, value]) => value !== base.seeds?.[name as keyof ThemeSeeds])
    .map(([name]) => `seed-${name}`);

  const colors = (scheme: ColorScheme): ThemeColors => {
    const own = theme.mode === 'advanced' ? (theme[scheme] ?? {}) : {};
    const under = base[scheme] ?? {};
    const changed = new Set([
      ...changedSeeds,
      ...Object.entries(own)
        .filter(([name, value]) => value !== under[name as keyof ThemeColors])
        .map(([name]) => name),
    ]);

    return {
      ...Object.fromEntries(Object.entries(under).filter(([name]) => !computedFrom(name, changed))),
      ...own,
    };
  };

  return {
    mode: 'advanced',
    seeds: { ...base.seeds, ...seeds },
    tones: { ...base.tones, ...(theme.mode === 'advanced' ? theme.tones : undefined) },
    light: colors('light'),
    dark: colors('dark'),
  };
}

/** Every seed as `generateColors` reads it: the theme's, or the kit's where it has none. */
function everySeed(theme: Theme): Required<ThemeSeeds> {
  const given = seedsOf(theme);

  return Object.fromEntries(
    Object.entries(defaultSeeds).map(([name, value]) => [
      name,
      normalizeColor(given[name as keyof ThemeSeeds]) ?? value,
    ]),
  ) as Required<ThemeSeeds>;
}

/**
 * Every token of a theme by its name without dashes: the colours `generateColors` computes, then
 * the app's own, those that are functions called with the colours.
 */
export function resolveTheme(theme: Theme, base?: AppTheme): ResolvedTheme {
  const whole = base === undefined ? theme : over(theme, base);
  const colors = generateColors(whole);
  const { tones, ...groups } = colors;
  const values = new Map<string, TokenValue>(
    Object.values(groups).flatMap((group) => Object.entries(group)),
  );
  const context = { colors, seeds: everySeed(whole) };

  for (const [name, token] of Object.entries(base?.tokens ?? {})) {
    const value = typeof token === 'function' ? token(context) : token;
    const problem = tokenProblem(value);

    if (problem !== undefined) {
      throw new Error(`theme: tokens.${name}: ${problem}`);
    }

    values.set(name, value);
  }

  return {
    values,
    tones: new Map(
      Object.entries(tones).map(([name, parts]) => [name, new Map(Object.entries(parts))]),
    ),
  };
}
