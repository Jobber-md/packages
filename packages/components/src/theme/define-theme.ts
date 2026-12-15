import { colorTokens } from './color-tokens.js';
import type { GeneratedColors, SchemeColor } from './generate-colors.js';
import { parseTheme } from './parse-theme.js';
import type { ThemeColors, ThemeIssue, ThemeSeeds } from './parse-theme.js';

/** What a token computed from the theme reads: every colour of it, and its seeds, all six set. */
export interface ThemeTokenContext {
  colors: GeneratedColors;
  seeds: Readonly<Required<ThemeSeeds>>;
}

/**
 * A token of an app's own: one value for both schemes (a length, a shadow, a colour), a colour per
 * scheme, or a function of the theme's colours, which follows a tenant's theme too.
 */
export type ThemeTokenValue =
  | string
  | SchemeColor
  | ((theme: ThemeTokenContext) => string | SchemeColor);

/**
 * An app's theme, what differs from the kit's: seeds, colour tokens by hand, the shape, and tokens
 * of its own by their keys in Tailwind's theme without `--` (`color-promo` is `bg-promo` and
 * `text-promo`, `gap-section` is `gap-section`), each a custom property of the same name.
 */
export interface ThemeConfig {
  seeds?: ThemeSeeds;
  light?: ThemeColors;
  dark?: ThemeColors;
  /** 0–4, `--roundness`. */
  roundness?: number;
  /** 0.75–1.25, `--density`. */
  density?: number;
  tokens?: Readonly<Record<string, ThemeTokenValue>>;
}

declare const defined: unique symbol;

/** A theme `defineTheme` returned: what `jobber-theme` writes and `themeToCss` takes as `base`. */
export type AppTheme = Readonly<ThemeConfig> & { readonly [defined]: true };

const tokenName = /^[a-z][\da-z]*(?:--?[\da-z]+)*$/;

const colorNames: ReadonlySet<string> = new Set(colorTokens.map((info) => info.name));

/** What a custom property's value can't hold outside quotes and brackets: it would end there. */
function endsEarly(value: string) {
  return /[;{}]|<\//.test(value.replaceAll(/"[^"]*"|'[^']*'|url\([^)]*\)/g, ''));
}

/** Why a token's value can't be written as CSS, or undefined when it can. */
export function tokenProblem(value: unknown): string | undefined {
  if (typeof value === 'string') {
    if (value.trim() === '') {
      return 'empty';
    }

    return endsEarly(value) ? 'a value alone, without `;` or `}`' : undefined;
  }

  if (typeof value !== 'object' || value === null) {
    return 'not a value: a string, { light, dark } or a function that gives one';
  }

  const { light, dark } = value as Partial<SchemeColor>;

  for (const [scheme, color] of Object.entries({ light, dark })) {
    if (typeof color !== 'string' || color.trim() === '') {
      return `no colour for ${scheme}`;
    }

    if (endsEarly(color)) {
      return `${scheme} is a value alone, without \`;\` or \`}\``;
    }

    // light-dark() takes colours only: a browser drops the whole value, and says nothing.
    if (/^[+-]?[\d.]/.test(color.trim())) {
      return `${scheme} is not a colour: a length is one value for both schemes`;
    }
  }

  return undefined;
}

/**
 * An app's theme, checked: the default export of its `theme.config.ts`, which `jobber-theme`
 * writes as CSS before the app starts. A mistake throws, with every problem in one message, since
 * it is the app's own code; a theme from a user goes through `parseTheme`, which leaves it out.
 *
 * ```ts
 * export default defineTheme({
 *   seeds: { brand: '#3d63dd' },
 *   roundness: 3,
 *   tokens: {
 *     'color-promo': { light: '#8a5a00', dark: '#ffd27a' },
 *     'gap-section': '2.5rem',
 *     'color-hero': ({ seeds }) => `oklch(from ${seeds.brand} 0.3 c h)`,
 *   },
 * });
 * ```
 */
export function defineTheme(config: ThemeConfig): AppTheme {
  const issues: ThemeIssue[] = [];
  const { tokens, ...rest } = config;
  // `mode` is a stored theme's: an app's has every part, and no mode to say.
  const { mode: _mode, ...parsed } = parseTheme({ ...rest, mode: 'advanced' }, (issue) =>
    issues.push(issue),
  );

  for (const [name, value] of Object.entries(tokens ?? {})) {
    const path = `tokens.${name}`;

    if (colorNames.has(name)) {
      issues.push({ path, message: "the kit's own colour: set it in light and dark" });
    } else if (!tokenName.test(name)) {
      issues.push({ path, message: 'not a name: lower case, without `--` before it' });
    } else if (typeof value !== 'function') {
      const message = tokenProblem(value);

      if (message !== undefined) {
        issues.push({ path, message });
      }
    }
  }

  if (issues.length > 0) {
    throw new Error(
      `defineTheme: ${issues.map(({ path, message }) => `${path}: ${message}`).join('; ')}`,
    );
  }

  const theme: ThemeConfig = { ...parsed, ...(tokens === undefined ? {} : { tokens }) };

  return theme as AppTheme;
}
