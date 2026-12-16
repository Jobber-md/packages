import { colorTokens } from './color-tokens.js';
import type { ComponentTokenName } from './component-tokens.js';
import type { GeneratedColors, SchemeColor } from './generate-colors.js';
import { parseTheme } from './parse-theme.js';
import type { ThemeColors, ThemeIssue, ThemeSeeds } from './parse-theme.js';
import type { ScaleToken } from './scale-tokens.js';
import { sizeFamily } from './size-families.js';
import type { SizeFamilyName, SizeProperty } from './size-families.js';
import { tokenProblem } from './token-value.js';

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
 * Sizes of an app's own, by family and by name: `{ button: { '2xl': { height: '3.5rem' } } }` is
 * `<Button size="2xl">`. Beside the family's own properties a size may set a component's variable by
 * its whole name (`table-head-font-size`), for what is inside an element of that size.
 */
export type ThemeSizes = {
  readonly [Name in SizeFamilyName]?: Readonly<
    Record<string, Readonly<Partial<Record<SizeProperty<Name> | ComponentTokenName, string>>>>
  >;
};

/**
 * An app's theme, what differs from the kit's: the dials (seeds, roundness, density), colour tokens
 * by hand, tones, the shared scales, the components' variables, sizes of its own, and tokens of its
 * own.
 */
export interface ThemeConfig {
  seeds?: ThemeSeeds;
  light?: ThemeColors;
  dark?: ThemeColors;
  /** Tones of the app's own, a colour each: `{ premium: '#7c3aed' }` is `tone="premium"`. */
  tones?: Readonly<Record<string, string>>;
  /** 0–4, `--roundness`. */
  roundness?: number;
  /** 0.75–1.25, `--density`. */
  density?: number;
  /** The kit's shared scales, a step each: `{ 'height-control-md': '2.5rem' }`. */
  scales?: Readonly<Partial<Record<ScaleToken, string>>>;
  /** The components' variables: `{ 'button-radius': '999px' }`. A colour may be `{ light, dark }`. */
  components?: Readonly<Partial<Record<ComponentTokenName, string | SchemeColor>>>;
  /** Sizes the kit doesn't have, by family. */
  sizes?: ThemeSizes;
  /**
   * Tokens of the app's own, by their keys in Tailwind's theme without `--` (`color-promo` is
   * `bg-promo` and `text-promo`), each a custom property of the same name.
   */
  tokens?: Readonly<Record<string, ThemeTokenValue>>;
}

declare const defined: unique symbol;

/** A theme `defineTheme` returned: what `jobber-theme` writes and `themeToCss` takes as `base`. */
export type AppTheme = Readonly<ThemeConfig> & { readonly [defined]: true };

const tokenName = /^[a-z][\da-z]*(?:--?[\da-z]+)*$/;

const sizeName = /^[\da-z][\da-z-]{0,31}$/;

const colorNames: ReadonlySet<string> = new Set(colorTokens.map((info) => info.name));

/** A plain object: what `{ … }` gives, and not a Promise, a class's instance or a list. */
export function isPlain(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value))
  );
}

/** The entries of one of the config's records, or a report that it isn't one. */
function entries(path: string, value: unknown, issues: ThemeIssue[]): [string, unknown][] {
  if (value === undefined) {
    return [];
  }

  if (!isPlain(value)) {
    issues.push({ path, message: 'not a set of values' });

    return [];
  }

  return Object.entries(value);
}

/** The app's own tokens: their names, and the values that are there before any colours. */
function checkTokens(tokens: unknown, issues: ThemeIssue[]) {
  for (const [name, value] of entries('tokens', tokens, issues)) {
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
}

/** Values alone, of `components`, `scales` or a size; `jobber-theme` checks the names. */
function checkValues(
  path: string,
  values: unknown,
  issues: ThemeIssue[],
  { colors }: { colors: boolean },
) {
  for (const [name, value] of entries(path, values, issues)) {
    const message =
      colors || typeof value === 'string'
        ? tokenProblem(value)
        : 'not a value: a string, one for both schemes';

    if (message !== undefined) {
      issues.push({ path: `${path}.${name}`, message });
    }
  }
}

function checkSizes(sizes: unknown, issues: ThemeIssue[]) {
  for (const [name, own] of entries('sizes', sizes, issues)) {
    const family = sizeFamily(name);

    if (family === undefined) {
      issues.push({ path: `sizes.${name}`, message: 'not a family that takes sizes' });
      continue;
    }

    for (const [size, values] of entries(`sizes.${name}`, own, issues)) {
      const path = `sizes.${name}.${size}`;

      if (family.kit.includes(size)) {
        issues.push({ path, message: "the kit's own size: set its variables in components" });
      } else if (sizeName.test(size)) {
        checkValues(path, values, issues, { colors: false });
      } else {
        issues.push({ path, message: "not a size's name: lower case letters, digits and `-`" });
      }
    }
  }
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
 *   tones: { premium: '#7c3aed' },
 *   scales: { 'height-control-md': '2.5rem' },
 *   components: { 'button-radius': '999px', 'card-shadow': 'none' },
 *   sizes: { button: { '2xl': { height: '3.5rem', padding: '1.75rem' } } },
 *   tokens: {
 *     'color-promo': { light: '#8a5a00', dark: '#ffd27a' },
 *     'color-hero': ({ seeds }) => `oklch(from ${seeds.brand} 0.3 c h)`,
 *   },
 * });
 * ```
 */
export function defineTheme(config: ThemeConfig): AppTheme {
  if (!isPlain(config)) {
    throw new Error('defineTheme: not a theme: an object, `defineTheme({ … })`');
  }

  const issues: ThemeIssue[] = [];
  const { tokens, scales, components, sizes, ...rest } = config;
  // `mode` is a stored theme's: an app's has every part, and no mode to say.
  const { mode: _mode, ...parsed } = parseTheme({ ...rest, mode: 'advanced' }, (issue) =>
    issues.push(issue),
  );

  checkValues('scales', scales, issues, { colors: false });
  checkValues('components', components, issues, { colors: true });
  checkSizes(sizes, issues);
  checkTokens(tokens, issues);

  if (issues.length > 0) {
    throw new Error(
      `defineTheme: ${issues.map(({ path, message }) => `${path}: ${message}`).join('; ')}`,
    );
  }

  const own = Object.fromEntries(
    Object.entries({ scales, components, sizes, tokens }).filter(([, part]) => part !== undefined),
  );
  const theme: ThemeConfig = { ...parsed, ...own };

  return theme as AppTheme;
}
