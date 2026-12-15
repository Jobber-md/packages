import { colorTokens } from './color-tokens.js';
import type { SchemeToken } from './color-tokens.js';
import { normalizeColor } from './color.js';

/**
 * The seeds a theme sets, one value for both schemes, that `generateColors` computes every colour
 * from: `brand` the company's colour, `ok`, `bad`, `warn` and `info` the states', `neutral` the
 * hue of the greys (a grey keeps them grey).
 */
export type ThemeSeeds = {
  brand?: string;
  ok?: string;
  bad?: string;
  warn?: string;
  info?: string;
  neutral?: string;
};

/**
 * Tokens set by hand for one scheme; the rest are the kit's, or computed from what is set. A token
 * set in both schemes becomes one `light-dark(light, dark)` in `themeToCss`.
 */
export type ThemeColors = Partial<Record<SchemeToken, string>>;

/**
 * A theme at run time, as an app stores it for a user or a tenant: only what differs from the
 * kit's. `simple` is one colour and everything else computed; `advanced` sets seeds, any colour
 * token by hand, apart for light and dark, and `tones` of the app's own, a colour each
 * (`data-tone="brand"`). `roundness` is 0–4 (`--roundness`), `density` 0.75–1.25 (`--density`).
 */
export type Theme =
  | { mode: 'simple'; brand: string; roundness?: number; density?: number }
  | {
      mode: 'advanced';
      seeds?: ThemeSeeds;
      light?: ThemeColors;
      dark?: ThemeColors;
      tones?: Record<string, string>;
      roundness?: number;
      density?: number;
    };

declare const checked: unique symbol;

/** A theme `parseTheme` returned: the only kind `themeToCss` takes. */
export type ParsedTheme = Theme & { readonly [checked]: true };

/** What `parseTheme` left out, and why: `path` is where it was (`light.bg-primary`). */
export interface ThemeIssue {
  path: string;
  message: string;
}

const seedNames = ['brand', 'ok', 'bad', 'warn', 'info', 'neutral'] as const;

/* The kit's own tones: an app's tone takes another name. */
const kitTones = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'];

const toneName = /^[a-z][a-z\d-]{0,31}$/;

const schemeTokens: ReadonlySet<string> = new Set(
  colorTokens.filter((info) => info.scheme === 'each').map((info) => info.name),
);

const ranges = { roundness: [0, 4], density: [0.75, 1.25] } as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * A theme from anywhere (a database, a form, JSON), checked: known tokens only, colour values
 * only (no `var()`, `url()`, `;` or `}`: `color.ts` says what reads as a colour), numbers in
 * their range. What fails is left out, not fixed, and reported to `onIssue`; a value that isn't a
 * theme at all gives an empty one, so a stored theme gone wrong never breaks a page.
 *
 * ```ts
 * const theme = parseTheme(JSON.parse(row.theme), (issue) => log.warn(issue));
 * ```
 */
export function parseTheme(input: unknown, onIssue?: (issue: ThemeIssue) => void): ParsedTheme {
  const report = (path: string, message: string) => onIssue?.({ path, message });

  const color = (path: string, value: unknown) => {
    const normalized = normalizeColor(value);

    if (normalized === undefined) {
      report(path, 'not a colour');
    }

    return normalized;
  };

  const number = (key: keyof typeof ranges, value: unknown) => {
    if (value === undefined) {
      return undefined;
    }

    const [min, max] = ranges[key];

    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
      report(key, `not a number from ${min} to ${max}`);

      return undefined;
    }

    return value;
  };

  const colors = (scheme: 'light' | 'dark', value: unknown) => {
    if (value === undefined) {
      return undefined;
    }

    if (!isRecord(value)) {
      report(scheme, 'not a set of tokens');

      return undefined;
    }

    const result: ThemeColors = {};

    for (const [name, tokenValue] of Object.entries(value)) {
      if (!schemeTokens.has(name)) {
        report(
          `${scheme}.${name}`,
          name.startsWith('seed-')
            ? 'a seed, one value for both schemes: set it in seeds'
            : 'not a colour token of the theme',
        );
        continue;
      }

      const normalized = color(`${scheme}.${name}`, tokenValue);

      if (normalized !== undefined) {
        result[name as SchemeToken] = normalized;
      }
    }

    return result;
  };

  const shape = (theme: Theme) => {
    const roundness = number('roundness', isRecord(input) ? input['roundness'] : undefined);
    const density = number('density', isRecord(input) ? input['density'] : undefined);

    return {
      ...theme,
      ...(roundness === undefined ? {} : { roundness }),
      ...(density === undefined ? {} : { density }),
    } as ParsedTheme;
  };

  if (!isRecord(input) || (input['mode'] !== 'simple' && input['mode'] !== 'advanced')) {
    report('mode', "not a theme: mode is 'simple' or 'advanced'");

    return { mode: 'advanced' } as ParsedTheme;
  }

  const known =
    input['mode'] === 'simple'
      ? ['mode', 'brand', 'roundness', 'density']
      : ['mode', 'seeds', 'light', 'dark', 'tones', 'roundness', 'density'];

  for (const key of Object.keys(input)) {
    if (!known.includes(key)) {
      report(key, 'not a part of a theme');
    }
  }

  if (input['mode'] === 'simple') {
    const brand = color('brand', input['brand']);

    return shape(brand === undefined ? { mode: 'advanced' } : { mode: 'simple', brand });
  }

  const theme: Extract<Theme, { mode: 'advanced' }> = { mode: 'advanced' };

  if (input['seeds'] !== undefined) {
    if (isRecord(input['seeds'])) {
      const seeds: ThemeSeeds = {};

      for (const [name, value] of Object.entries(input['seeds'])) {
        if (!(seedNames as readonly string[]).includes(name)) {
          report(`seeds.${name}`, 'not a seed: brand, ok, bad, warn, info or neutral');
          continue;
        }

        const normalized = color(`seeds.${name}`, value);

        if (normalized !== undefined) {
          seeds[name as (typeof seedNames)[number]] = normalized;
        }
      }

      theme.seeds = seeds;
    } else {
      report('seeds', 'not a set of seeds');
    }
  }

  if (input['tones'] !== undefined) {
    if (isRecord(input['tones'])) {
      const tones: Record<string, string> = {};

      for (const [name, value] of Object.entries(input['tones'])) {
        if (!toneName.test(name) || kitTones.includes(name)) {
          report(`tones.${name}`, "not a tone's name: lower case, and none of the kit's six");
          continue;
        }

        const normalized = color(`tones.${name}`, value);

        if (normalized !== undefined) {
          tones[name] = normalized;
        }
      }

      theme.tones = tones;
    } else {
      report('tones', 'not a set of tones');
    }
  }

  const light = colors('light', input['light']);
  const dark = colors('dark', input['dark']);

  if (light) {
    theme.light = light;
  }

  if (dark) {
    theme.dark = dark;
  }

  return shape(theme);
}
