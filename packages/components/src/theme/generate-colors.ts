import {
  black,
  clip,
  format,
  fromOklab,
  fromOklch,
  mix,
  round,
  toOklab,
  toOklch,
  white,
} from './color-space.js';
/*
 * Every colour of the theme, computed from a few seeds: the company's colour, the states' colours
 * and a neutral. The thresholds are APCA's (body text Lc 75, a label on a fill 60, an edge 45),
 * measured on the values as they are written, so a test can hold them for any seed. A coloured
 * role moves from its seed only as far as its thresholds need, in the seed's own hue (`path`). themes/default.css is this function's output for the kit's own seeds
 * (scripts/default-theme.mjs writes it).
 */
import { colorTokens } from './color-tokens.js';
import type { ColorTokenGroup } from './color-tokens.js';
import { normalizeColor, parseColor } from './color.js';
import type { Rgba } from './color.js';
import { lightnessContrast } from './contrast.js';
import type { Theme, ThemeSeeds } from './parse-theme.js';

export type ColorScheme = 'light' | 'dark';

/** One token's value in each scheme: `themeToCss` writes it as `light-dark(light, dark)`. */
export interface SchemeColor {
  light: string;
  dark: string;
}

/** The groups the colours come in: colorTokens' groups, and `brand`, the brand panel's. */
export type ColorGroup = Exclude<ColorTokenGroup, 'seed'> | 'brand';

/** A tone's colours, as `data-tone` gives them to an element (`--tone-bg` …). */
export type ToneColorName =
  | 'bg'
  | 'bg-hover'
  | 'bg-pressed'
  | 'on'
  | 'text'
  | 'subtle'
  | 'subtle-hover'
  | 'subtle-pressed'
  | 'border';

/**
 * What `generateColors` gives: every token by its group, by its name without dashes
 * (`colors.fill['bg-primary']`), and an app's own tones by their names (`colors.tones.brand.bg`).
 */
export type GeneratedColors = Record<ColorGroup, Record<string, SchemeColor>> & {
  tones: Record<string, Record<ToneColorName, SchemeColor>>;
};

type SeedName = keyof ThemeSeeds;

/** The kit's own seeds: a neutral slate, no company's, and the states' usual colours. */
export const defaultSeeds: Readonly<Required<ThemeSeeds>> = {
  brand: '#64748b',
  ok: '#1f8a4c',
  bad: '#d92d3a',
  warn: '#b7791f',
  info: '#1b6fb3',
  neutral: '#737373',
};

/*
 * The neutrals, light and dark, for a grey neutral seed. A seed with a hue tints them: a
 * surface a little, an ink (text, divider, a control's edge) more, each at its own lightness; one
 * with a threshold (colorTokens' `contrast`) then moves as far as it needs to hold it, as a hue
 * changes how bright a lightness looks. `fixed` ones keep their value whatever the seed.
 *
 * Text holds its threshold on every surface it sits on, down to the darkest one (surface-muted):
 * text-neutral Lc 105 / 98 / 94 on surface / page / muted, −96 in dark; the muted text 89 / 83 / 79
 * and 75 on a chip on the page; the subtle text 64 / 58 / 54, for labels and large text only.
 * Subtle fills and the divider are the text's ink, not a grey: they darken whatever they sit on (a
 * card, the page, a band), so a hover, a chip, a skeleton or a line shows on all three. Hover is
 * lighter than the resting chip: rows, menu items and ghost buttons hover, chips don't. A divider
 * that is also the edge of something pressable is twice as strong under the pointer and 2.5 times
 * while pressed, plainly more than a divider and still under a control's edge (Lc 45), so it never
 * reads as a field. On dark the page is lighter than the cards on it: a card's edge is its border,
 * which no shadow could be there.
 */
const neutrals: readonly (readonly [string, string, string, 'surface' | 'ink' | 'fixed'])[] = [
  ['surface', '#ffffff', '#111111', 'surface'],
  ['surface-overlay', '#ffffff', '#191919', 'surface'],
  ['surface-page', '#f4f4f4', '#181818', 'surface'],
  ['surface-muted', '#ededed', '#212121', 'surface'],
  ['surface-inverse', '#171717', '#eeeeee', 'ink'],
  ['backdrop', 'rgb(17 17 17 / 0.32)', 'rgb(0 0 0 / 0.55)', 'fixed'],
  ['bg-neutral-subtle', 'rgb(23 23 23 / 0.062)', 'rgb(240 240 240 / 0.085)', 'ink'],
  ['bg-neutral-subtle-hover', 'rgb(23 23 23 / 0.038)', 'rgb(240 240 240 / 0.035)', 'ink'],
  ['bg-neutral-subtle-pressed', 'rgb(23 23 23 / 0.072)', 'rgb(240 240 240 / 0.07)', 'ink'],
  ['border-neutral', 'rgb(23 23 23 / 0.09)', 'rgb(240 240 240 / 0.1)', 'ink'],
  ['border-neutral-hover', 'rgb(23 23 23 / 0.18)', 'rgb(240 240 240 / 0.2)', 'ink'],
  ['border-neutral-pressed', 'rgb(23 23 23 / 0.225)', 'rgb(240 240 240 / 0.25)', 'ink'],
  ['border-control', '#ababab', '#9f9f9f', 'ink'],
  ['border-control-hover', '#858585', '#b8b8b8', 'ink'],
  ['text-neutral', '#171717', '#eeeeee', 'ink'],
  ['text-neutral-muted', '#4d4d4d', '#d2d2d2', 'ink'],
  ['text-neutral-subtle', '#858585', '#bababa', 'ink'],
  ['text-inverse', '#ffffff', '#111111', 'surface'],
  ['on-media', 'rgb(255 255 255 / 0.92)', 'rgb(255 255 255 / 0.92)', 'fixed'],
];

/*
 * Categories (charts, course cards): fixed, not from a seed. Text on them Lc 90 and more; the
 * strong ones, progress segments and chart marks, Lc 45 and more on the page. Coral and rose are
 * the AI trainer's angry customers: warm reds that are never a state.
 */
const accents: readonly (readonly [string, string, string])[] = [
  ['bg-accent-teal', '#e3f6f3', '#12302d'],
  ['bg-accent-purple', '#efecfb', '#241f3d'],
  ['bg-accent-blue', '#e5f0fa', '#132c43'],
  ['bg-accent-peach', '#ffefcf', '#382c12'],
  ['text-on-accent-teal', '#0f3f3c', '#d5f3ef'],
  ['text-on-accent-purple', '#2f2563', '#e3defa'],
  ['text-on-accent-blue', '#123a5c', '#d6e8f8'],
  ['text-on-accent-peach', '#4a2f06', '#fce9c6'],
  ['bg-accent-coral', '#fde7df', '#3b1c12'],
  ['bg-accent-rose', '#fbe3ea', '#3a1421'],
  ['text-on-accent-coral', '#5a1f0c', '#fbdacd'],
  ['text-on-accent-rose', '#5c1430', '#f8d3df'],
  ['bg-accent-teal-strong', '#078a85', '#2dd1ca'],
  ['bg-accent-purple-strong', '#6c4fd0', '#a893f2'],
  ['bg-accent-blue-strong', '#1b6fb3', '#6fb3ea'],
  ['bg-accent-peach-strong', '#b9572a', '#f0a27c'],
];

/** The kit's coloured roles and the seed each is computed from. */
const roles = [
  ['primary', 'brand'],
  ['danger', 'bad'],
  ['success', 'ok'],
  ['warning', 'warn'],
  ['info', 'info'],
] as const;

/** Tokens colorTokens doesn't offer to a theme (one app alone needs them), by their group. */
const extraGroups: Readonly<Record<string, ColorGroup>> = {
  'bg-accent-coral': 'accent',
  'bg-accent-rose': 'accent',
  'text-on-accent-coral': 'accent',
  'text-on-accent-rose': 'accent',
  'surface-page-brand': 'brand',
  'surface-brand': 'brand',
  'surface-brand-glow': 'brand',
  'surface-brand-raised': 'brand',
  'surface-brand-raised-hover': 'brand',
  'text-on-brand': 'brand',
  'text-on-brand-muted': 'brand',
  'focus-on-brand': 'brand',
  'bg-brand-action': 'brand',
  'bg-brand-action-hover': 'brand',
  'text-on-brand-action': 'brand',
};

const thresholds: ReadonlyMap<string, readonly { on: string; lc: number }[]> = new Map(
  colorTokens.map((info) => [info.name, info.contrast]),
);

const groupOf: ReadonlyMap<string, ColorGroup> = new Map([
  ...colorTokens
    .filter((info) => info.group !== 'seed')
    .map((info) => [info.name, info.group as ColorGroup] as const),
  ...Object.entries(extraGroups),
]);

const tintSettings = {
  // A tint is as strong as the coloured text on it allows (8% light, 16% dark); pressed goes 1.5
  // times as far in: (1 - 0.12) / (1 - 0.08) and (1 - 0.24) / (1 - 0.16) of it stay.
  light: { tint: 0.08, press: 0.956522, pageLightness: (l: number) => Math.max(l, 0.9674) },
  dark: { tint: 0.16, press: 0.904762, pageLightness: (l: number) => Math.min(l, 0.2092) },
} as const;

const contrast = lightnessContrast;

/** A translucent colour laid over another (white unless given), as APCA measures it. */
function solid(color: Rgba, base: Rgba = white): Rgba {
  if (color.alpha >= 1) {
    return color;
  }

  const blend = (channel: number, under: number) =>
    channel * color.alpha + under * (1 - color.alpha);

  return {
    r: blend(color.r, base.r),
    g: blend(color.g, base.g),
    b: blend(color.b, base.b),
    alpha: 1,
  };
}

/** The screen luminance theme.css measured a fill by: each channel to the power of 2.4. */
function luminance({ r, g, b }: Rgba) {
  return 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
}

/**
 * The path a colour takes to get darker or lighter in its own hue, from 0 (the colour) to 1:
 * towards black in OKLab, which fades its chroma as a shade of a paint does; or brighter with its
 * channels in proportion first, which keeps it colourful, then towards white. A
 * dark seed on a dark page would turn grey on the way straight to white.
 */
function path(color: Rgba, direction: 1 | -1) {
  if (direction < 0) {
    return (share: number) => round(mix(black, color, share));
  }

  const brightest = Math.max(color.r, color.g, color.b, 1e-6);
  const scaled = (scale: number) =>
    clip({ r: color.r * scale, g: color.g * scale, b: color.b * scale, alpha: 1 });

  // Brighter in proportion up to luminance 0.45 at most: past it, a colour reads as a neon.
  let top = Math.max(1, 1 / brightest);

  if (luminance(scaled(top)) > 0.45) {
    let low = 1;

    for (let step = 0; step < 30; step += 1) {
      const middle = (low + top) / 2;

      if (luminance(scaled(middle)) > 0.45) {
        top = middle;
      } else {
        low = middle;
      }
    }

    top = low;
  }

  const lifted = scaled(top);

  return (share: number) =>
    share <= 0.5
      ? round(scaled(1 + (top - 1) * share * 2))
      : round(mix(white, lifted, share * 2 - 1));
}

/**
 * The colour nearest the seed that passes: the seed itself when it already does, else the least
 * step along its path (`path`) darker (`-1`) or lighter (`1`) that does. Each candidate is
 * measured as it will be written, rounded to 8 bits.
 */
function nearest(seed: Rgba, direction: 1 | -1, passes: (color: Rgba) => boolean) {
  const start = round(clip(solid(seed)));

  if (passes(start)) {
    return start;
  }

  const at = path(start, direction);
  let near = 0;
  let far = 1;

  if (!passes(at(far))) {
    return at(far);
  }

  for (let step = 0; step < 30; step += 1) {
    const middle = (near + far) / 2;

    if (passes(at(middle))) {
      far = middle;
    } else {
      near = middle;
    }
  }

  return at(far);
}

/*
 * Hover and press move a colour further from its label, so its contrast only grows: darker in
 * light (by 0.92 and 0.85 of each channel), towards white in dark (12% and 22% of the way).
 */
function state(color: Rgba, scheme: ColorScheme, step: 'hover' | 'pressed'): Rgba {
  if (scheme === 'light') {
    const factor = step === 'hover' ? 0.920705 : 0.851851;

    return round({ r: color.r * factor, g: color.g * factor, b: color.b * factor, alpha: 1 });
  }

  const share = step === 'hover' ? 0.12 : 0.22;
  const lift = (channel: number) => (channel ** 2.4 + (1 - channel ** 2.4) * share) ** (1 / 2.4);

  return round({ r: lift(color.r), g: lift(color.g), b: lift(color.b), alpha: 1 });
}

/**
 * A label on a fill: white or black, as the fill's own luminance says, not the scheme. The fills
 * computed here take the scheme's label; a fill set by hand takes black once it is lighter than
 * 0.34, where black starts to read better than white.
 */
function label(fill: Rgba) {
  return luminance(fill) < 0.34 ? white : black;
}

interface Surfaces {
  surface: Rgba;
  page: Rgba;
  muted: Rgba;
}

/**
 * A coloured role or tone from its seed. The fill moves just far enough for its label to reach
 * Lc 60 and its edge Lc 45 on every surface: white labels on dark fills in light, black on light
 * ones in dark. The text reaches Lc 75 on every surface and on its own tint. `pick` gives a value
 * set by hand in its place, so what is computed from it follows.
 */
function tone(
  seed: Rgba,
  scheme: ColorScheme,
  { surface, page, muted }: Surfaces,
  pick: (name: ToneColorName, compute: () => Rgba) => Rgba,
) {
  const grounds = [surface, page, muted];
  const { tint, press } = tintSettings[scheme];
  const base = round(clip(solid(seed)));

  const subtle = pick('subtle', () => round(mix(base, solid(surface), tint)));

  pick('subtle-hover', () => round(mix(solid(subtle), solid(surface), 0.6)));
  pick('subtle-pressed', () => round(mix(solid(subtle), base, press)));

  const fill = pick('bg', () =>
    scheme === 'light'
      ? nearest(
          base,
          -1,
          (color) =>
            -contrast(white, color) >= 60 &&
            grounds.every((ground) => contrast(color, solid(ground)) >= 45),
        )
      : nearest(
          base,
          1,
          (color) =>
            contrast(black, color) >= 60 &&
            grounds.every((ground) => -contrast(color, solid(ground)) >= 45),
        ),
  );

  pick('bg-hover', () => state(solid(fill), scheme, 'hover'));
  pick('bg-pressed', () => state(solid(fill), scheme, 'pressed'));
  pick('on', () => label(solid(fill)));
  pick('border', () => fill);

  const backgrounds = [...grounds, subtle].map((ground) => solid(ground));

  return pick('text', () =>
    scheme === 'light'
      ? nearest(base, -1, (color) => backgrounds.every((ground) => contrast(color, ground) >= 75))
      : nearest(base, 1, (color) => backgrounds.every((ground) => -contrast(color, ground) >= 75)),
  );
}

/** A neutral in the neutral seed's hue: a surface a little, an ink more. */
function neutral(value: string, kind: 'surface' | 'ink' | 'fixed', seed: Rgba) {
  const color = parseColor(value) as Rgba;
  const { c, h } = toOklch(seed);

  if (kind === 'fixed' || c < 0.002) {
    return color;
  }

  const [factor, cap] = kind === 'surface' ? [0.12, 0.012] : [0.3, 0.03];

  return round(
    fromOklch(
      { l: toOklch({ ...color, alpha: 1 }).l, c: Math.min(c * factor, cap), h },
      color.alpha,
    ),
  );
}

/** A colour of the brand at a fixed lightness, its chroma scaled, cut to the gamut as CSS does. */
function brandShade(seed: Rgba, lightness: number, chroma: number) {
  const { c, h } = toOklch(seed);
  const radians = (h * Math.PI) / 180;

  return round(
    clip(fromOklab([lightness, c * chroma * Math.cos(radians), c * chroma * Math.sin(radians)])),
  );
}

interface Input {
  seeds: Record<SeedName, Rgba>;
  overrides: Record<ColorScheme, Map<string, { color: Rgba; text: string }>>;
  tones: [string, Rgba][];
}

/** One scheme's colours, in the order each is computed from the ones before it. */
function scheme(input: Input, name: ColorScheme) {
  const values = new Map<string, { color: Rgba; text: string }>();
  const overrides = input.overrides[name];
  const { seeds } = input;

  const set = (token: string, compute: () => Rgba) => {
    const value = overrides.get(token) ?? { color: compute(), text: '' };

    values.set(token, value);

    return value.color;
  };

  const get = (token: string) => (values.get(token) as { color: Rgba }).color;

  /*
   * A neutral held to its thresholds against the ones before it: lighter or darker, whichever
   * takes it away from what it sits on. A translucent ground is laid over the surface.
   */
  const holding = (token: string, color: Rgba) => {
    const grounds = (thresholds.get(token) ?? [])
      .filter((pair) => values.has(pair.on))
      .map((pair) => ({ ground: solid(get(pair.on), solid(get('surface'))), lc: pair.lc }));
    const first = grounds[0];

    if (first === undefined || color.alpha < 1) {
      return color;
    }

    const direction = luminance(color) > luminance(first.ground) ? 1 : -1;

    return nearest(color, direction, (candidate) =>
      grounds.every(({ ground, lc }) => Math.abs(contrast(candidate, ground)) >= lc),
    );
  };

  for (const [token, light, dark, kind] of neutrals) {
    set(token, () => holding(token, neutral(name === 'light' ? light : dark, kind, seeds.neutral)));
  }

  for (const [token, light, dark] of accents) {
    set(token, () => parseColor(name === 'light' ? light : dark) as Rgba);
  }

  const surfaces: Surfaces = {
    surface: get('surface'),
    page: get('surface-page'),
    muted: get('surface-muted'),
  };
  const { tint, pageLightness } = tintSettings[name];
  const surface = solid(surfaces.surface);

  // The grey fill is the muted text, and its label the surface: dark on light, light on dark.
  const neutralFill = set('bg-neutral', () => get('text-neutral-muted'));

  set('bg-neutral-hover', () => state(solid(neutralFill), name, 'hover'));
  set('bg-neutral-pressed', () => state(solid(neutralFill), name, 'pressed'));
  set('text-on-neutral', () => get('surface'));

  const tokenOf: Record<ToneColorName, (role: string) => string> = {
    bg: (role) => `bg-${role}`,
    'bg-hover': (role) => `bg-${role}-hover`,
    'bg-pressed': (role) => `bg-${role}-pressed`,
    on: (role) => `text-on-${role}`,
    text: (role) => `text-${role}`,
    subtle: (role) => `bg-${role}-subtle`,
    'subtle-hover': (role) => `bg-${role}-subtle-hover`,
    'subtle-pressed': (role) => `bg-${role}-subtle-pressed`,
    border: (role) => `border-${role}`,
  };

  for (const [role, seed] of roles) {
    tone(seeds[seed], name, surfaces, (part, compute) => set(tokenOf[part](role), compute));
  }

  const primaryText = get('text-primary');

  set('text-primary-hover', () => state(solid(primaryText), name, 'hover'));
  set('text-primary-pressed', () => state(solid(primaryText), name, 'pressed'));
  set('focus', () => get('text-primary'));

  const brand = round(clip(solid(seeds.brand)));

  /*
   * The highlighter in an article (`mark`): the warning's hue at three times its tint, or less
   * where a dark warning would leave the text on it under Lc 75.
   */
  set('bg-highlight', () => {
    const warning = round(clip(solid(seeds.warn)));
    const text = solid(get('text-neutral'), surface);
    const at = (share: number) => round(mix(warning, surface, share));
    const holds = (share: number) => Math.abs(contrast(text, at(share))) >= 75;

    if (holds(tint * 3)) {
      return at(tint * 3);
    }

    let low = 0;
    let high = tint * 3;

    for (let step = 0; step < 30; step += 1) {
      const middle = (low + high) / 2;

      if (holds(middle)) {
        low = middle;
      } else {
        high = middle;
      }
    }

    return at(low);
  });
  // The text selection's tint, and a table's cells selected in the editor.
  set('bg-selection', () => round(mix(brand, surface, 0.24)));

  /*
   * The brand's tint behind the sign-in pages, its lightness held to the grey page's (a dark
   * brand's tint would be darker on light, any tint lighter on dark), so every Lc measured on the
   * page holds here too.
   */
  set('surface-page-brand', () => {
    const [l, a, b] = toOklab(mix(brand, surface, tint));

    return round(clip(fromOklab([pageLightness(l), a, b])));
  });

  // The brand panel: a deep shade of the brand, white on it, and its glow, at fixed lightnesses.
  const panel = set('surface-brand', () => brandShade(brand, 0.32, 0.7));

  set('surface-brand-glow', () => brandShade(brand, 0.4, 0.8));
  set('surface-brand-raised', () => ({ ...white, alpha: 0.12 }));
  set('surface-brand-raised-hover', () => ({ ...white, alpha: 0.2 }));
  set('text-on-brand', () => white);
  set('text-on-brand-muted', () => round(mix(white, solid(panel), 0.88)));
  set('focus-on-brand', () => white);
  set('bg-brand-action', () => white);
  set('bg-brand-action-hover', () => brandShade(brand, 0.975, 0.14));
  set('text-on-brand-action', () => brandShade(brand, 0.24, 0.56));

  /*
   * Charts: series 1…6 are categories, so only the brand and the accents, never a state colour.
   * Teal is fifth, before the grey: the default brand is a slate grey itself. The sequential
   * scale is five steps of the primary fill mixed into the surface.
   */
  const primary = get('bg-primary');

  set('chart-1', () => primary);
  set('chart-2', () => get('bg-accent-blue-strong'));
  set('chart-3', () => get('bg-accent-purple-strong'));
  set('chart-4', () => get('bg-accent-peach-strong'));
  set('chart-5', () => get('bg-accent-teal-strong'));
  set('chart-6', () => get('text-neutral-muted'));

  for (const [step, share] of [
    [1, 0.12],
    [2, 0.3],
    [3, 0.5],
    [4, 0.75],
  ] as const) {
    set(`chart-seq-${step}`, () => round(mix(solid(primary), surface, share)));
  }

  set('chart-seq-5', () => primary);

  const tones = input.tones.map(([toneName, seed]) => {
    const own = new Map<ToneColorName, Rgba>();

    tone(seed, name, surfaces, (part, compute) => {
      const color = compute();

      own.set(part, color);

      return color;
    });

    return [toneName, own] as const;
  });

  return { values, tones };
}

const seedNames = Object.keys(defaultSeeds) as SeedName[];

function read(input: Theme | string | undefined): Input {
  const theme: Theme =
    typeof input === 'string' ? { mode: 'simple', brand: input } : (input ?? { mode: 'advanced' });
  const given: ThemeSeeds = theme.mode === 'simple' ? { brand: theme.brand } : (theme.seeds ?? {});

  const seeds = Object.fromEntries(
    seedNames.map((seed) => [
      seed,
      parseColor(given[seed] ?? '') ?? (parseColor(defaultSeeds[seed]) as Rgba),
    ]),
  ) as Record<SeedName, Rgba>;

  const overrides = (colors: Partial<Record<string, string>> | undefined) => {
    const map = new Map<string, { color: Rgba; text: string }>();

    for (const [token, value] of Object.entries(colors ?? {})) {
      const text = normalizeColor(value);
      const color = text === undefined ? undefined : parseColor(text);

      if (text !== undefined && color && groupOf.has(token)) {
        map.set(token, { color, text });
      }
    }

    return map;
  };

  const tones: [string, Rgba][] = [];

  for (const [toneName, value] of Object.entries(
    (theme.mode === 'advanced' ? theme.tones : undefined) ?? {},
  )) {
    const color = parseColor(normalizeColor(value) ?? '');

    // Checked here too: a tone's name goes into a selector (`themeToCss`).
    if (color && /^[a-z][a-z\d-]{0,31}$/.test(toneName)) {
      tones.push([toneName, color]);
    }
  }

  return {
    seeds,
    overrides: {
      light: overrides(theme.mode === 'advanced' ? theme.light : undefined),
      dark: overrides(theme.mode === 'advanced' ? theme.dark : undefined),
    },
    tones,
  };
}

/**
 * Every colour of the theme, light and dark, from its seeds: one colour (the company's), or a
 * theme as an app stores it (`Theme`), with the states' and the neutral's seeds, colours set by
 * hand (what is computed from one follows it) and tones of the app's own. A value that isn't a
 * colour is left out; check a theme from a user with `parseTheme` first.
 *
 * ```ts
 * const colors = generateColors('#3d63dd');
 * colors.fill['bg-primary']; // { light: '#3d63dd', dark: '#…' }
 *
 * generateColors({ mode: 'advanced', seeds: { brand: '#3d63dd' }, tones: { brand: '#e11d48' } })
 *   .tones.brand.bg;
 * ```
 */
export function generateColors(theme?: Theme | string): GeneratedColors {
  const input = read(theme);
  const light = scheme(input, 'light');
  const dark = scheme(input, 'dark');

  const colors = Object.fromEntries(
    ['surface', 'text', 'fill', 'tint', 'border', 'focus', 'accent', 'chart', 'brand'].map(
      (group) => [group, {}],
    ),
  ) as GeneratedColors;

  for (const [token, value] of light.values) {
    const group = groupOf.get(token) as ColorGroup;
    const darkValue = dark.values.get(token) as { color: Rgba; text: string };

    colors[group][token] = {
      light: value.text || format(value.color),
      dark: darkValue.text || format(darkValue.color),
    };
  }

  colors.tones = {};

  for (const [index, [toneName, own]] of light.tones.entries()) {
    const darkOwn = (dark.tones[index] as (typeof dark.tones)[number])[1];

    colors.tones[toneName] = Object.fromEntries(
      [...own].map(([part, color]) => [
        part,
        { light: format(color), dark: format(darkOwn.get(part) as Rgba) },
      ]),
    ) as Record<ToneColorName, SchemeColor>;
  }

  return colors;
}
