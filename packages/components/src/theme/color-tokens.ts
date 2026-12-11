/*
 * The theme's colour tokens as data, for an app's theme settings: what each one is, whether it is
 * an input or computed from others by `generateColors`, and what it must stand out from. A seed is
 * an input of `generateColors`, not a custom property; the rest are the theme's CSS. This says
 * which tokens each is computed from, so a settings screen knows what moves when a token is set
 * by hand. Tokens one app alone needs (the brand panel, the tinted
 * sign-in page, the coral and rose accents) are not here: they are leaving the kit
 * (docs/css-proposal.md, 3.6).
 */

/** What a token colours, for grouping them on a settings screen. */
export type ColorTokenGroup =
  | 'seed'
  | 'surface'
  | 'text'
  | 'fill'
  | 'tint'
  | 'border'
  | 'focus'
  | 'accent'
  | 'chart';

/**
 * How central a token is: `core` the few a theme is mostly made of, `detail` the states and
 * shades around them, `semantic` the ones that carry a meaning (errors, warnings, focus), which an
 * app may keep out of a tenant's hands.
 */
export type ColorTokenLevel = 'core' | 'detail' | 'semantic';

/** A threshold a token holds against another: APCA Lc, as the theme measures it (75, 60, 45, 30). */
export interface ContrastPair<Name extends string = string> {
  /** The token it is drawn on. */
  on: Name;
  /** The |Lc| it should reach there. */
  lc: number;
}

/** One colour token of the theme. */
export interface ColorTokenInfo<Name extends string = string> {
  /** The custom property without its dashes: `bg-primary` is `--bg-primary`. */
  name: Name;
  label: string;
  group: ColorTokenGroup;
  level: ColorTokenLevel;
  /** `input` is a value of its own; `derived` is computed by `generateColors` from `dependsOn`. */
  kind: 'input' | 'derived';
  /** The tokens its formula reads: one set by hand moves this one too. */
  dependsOn: readonly Name[];
  /** What it must stand out from, when it is drawn on another token. */
  contrast: readonly ContrastPair<Name>[];
  /**
   * `both` for the seeds, one value in light and dark; `each` for a token with a value per scheme:
   * an input's two are one `light-dark(light, dark)` in the theme's CSS, a derived one's come from
   * its formula in each scheme.
   */
  scheme: 'both' | 'each';
}

function token<const Name extends string>(
  name: Name,
  label: string,
  group: ColorTokenGroup,
  level: ColorTokenLevel,
  dependsOn: readonly string[] = [],
  contrast: readonly ContrastPair[] = [],
) {
  return {
    name,
    label,
    group,
    level,
    kind: dependsOn.length > 0 ? 'derived' : 'input',
    dependsOn,
    contrast,
    scheme: group === 'seed' ? 'both' : 'each',
  } as const;
}

const onSurfaces = (lc: number) => [
  { on: 'surface', lc },
  { on: 'surface-page', lc },
  { on: 'surface-muted', lc },
];

/** A coloured role's tokens: its fill, label, text, tint and edge, all from one seed. */
function role<const Role extends string, const Seed extends string>(
  name: Role,
  seed: Seed,
  title: string,
  level: ColorTokenLevel,
) {
  return [
    token(`bg-${name}`, `${title} fill`, 'fill', level, [seed]),
    token(`bg-${name}-hover`, `${title} fill, hover`, 'fill', 'detail', [`bg-${name}`]),
    token(`bg-${name}-pressed`, `${title} fill, pressed`, 'fill', 'detail', [`bg-${name}`]),
    token(
      `text-on-${name}`,
      `Text on ${title.toLowerCase()} fill`,
      'text',
      'detail',
      [`bg-${name}`],
      [{ on: `bg-${name}`, lc: 60 }],
    ),
    token(
      `text-${name}`,
      `${title} text`,
      'text',
      level,
      [seed],
      [...onSurfaces(75), { on: `bg-${name}-subtle`, lc: 75 }],
    ),
    token(`bg-${name}-subtle`, `${title} tint`, 'tint', level, [seed, 'surface']),
    token(`bg-${name}-subtle-hover`, `${title} tint, hover`, 'tint', 'detail', [
      `bg-${name}-subtle`,
      'surface',
    ]),
    token(`bg-${name}-subtle-pressed`, `${title} tint, pressed`, 'tint', 'detail', [
      `bg-${name}-subtle`,
      seed,
    ]),
    token(
      `border-${name}`,
      `${title} border`,
      'border',
      'detail',
      [`bg-${name}`],
      [{ on: 'surface', lc: 45 }],
    ),
  ] as const;
}

/** An accent: a fixed category colour, its text, and its strong mark. */
function accent<const Name extends string>(name: Name, title: string) {
  return [
    token(`bg-accent-${name}`, `${title} accent`, 'accent', 'detail'),
    token(
      `text-on-accent-${name}`,
      `Text on ${title.toLowerCase()} accent`,
      'accent',
      'detail',
      [],
      [{ on: `bg-accent-${name}`, lc: 75 }],
    ),
    token(
      `bg-accent-${name}-strong`,
      `${title} accent, strong`,
      'accent',
      'detail',
      [],
      [{ on: 'surface-page', lc: 45 }],
    ),
  ] as const;
}

const tokens = [
  token('seed-brand', 'Brand colour', 'seed', 'core'),
  token('seed-ok', 'Success colour', 'seed', 'semantic'),
  token('seed-bad', 'Danger colour', 'seed', 'semantic'),
  token('seed-warn', 'Warning colour', 'seed', 'semantic'),
  token('seed-info', 'Info colour', 'seed', 'semantic'),
  token('seed-neutral', 'Neutral colour', 'seed', 'core'),

  token('surface', 'Surface', 'surface', 'core', ['seed-neutral']),
  token('surface-overlay', 'Overlay surface', 'surface', 'detail', ['seed-neutral']),
  token('surface-page', 'Page', 'surface', 'core', ['seed-neutral']),
  token('surface-muted', 'Muted surface', 'surface', 'detail', ['seed-neutral']),
  token('surface-inverse', 'Inverse surface', 'surface', 'detail', ['seed-neutral']),
  token('backdrop', 'Backdrop', 'surface', 'detail'),

  token(
    'text-neutral',
    'Text',
    'text',
    'core',
    ['seed-neutral'],
    [...onSurfaces(75), { on: 'surface-overlay', lc: 75 }, { on: 'bg-highlight', lc: 75 }],
  ),
  token(
    'text-neutral-muted',
    'Muted text',
    'text',
    'core',
    ['seed-neutral'],
    [...onSurfaces(75), { on: 'bg-neutral-subtle', lc: 75 }],
  ),
  token('text-neutral-subtle', 'Subtle text', 'text', 'detail', ['seed-neutral'], onSurfaces(45)),
  token(
    'text-inverse',
    'Inverse text',
    'text',
    'detail',
    ['seed-neutral'],
    [{ on: 'surface-inverse', lc: 75 }],
  ),
  token('on-media', 'Text on media', 'text', 'detail'),

  token('bg-neutral', 'Neutral fill', 'fill', 'detail', ['text-neutral-muted']),
  token('bg-neutral-hover', 'Neutral fill, hover', 'fill', 'detail', ['bg-neutral']),
  token('bg-neutral-pressed', 'Neutral fill, pressed', 'fill', 'detail', ['bg-neutral']),
  token(
    'text-on-neutral',
    'Text on neutral fill',
    'text',
    'detail',
    ['surface'],
    [{ on: 'bg-neutral', lc: 60 }],
  ),
  token('bg-neutral-subtle', 'Neutral tint', 'tint', 'detail', ['seed-neutral']),
  token('bg-neutral-subtle-hover', 'Neutral tint, hover', 'tint', 'detail', ['seed-neutral']),
  token('bg-neutral-subtle-pressed', 'Neutral tint, pressed', 'tint', 'detail', ['seed-neutral']),

  token('border-neutral', 'Divider', 'border', 'detail', ['seed-neutral']),
  token('border-neutral-hover', 'Divider, hover', 'border', 'detail', ['seed-neutral']),
  token('border-neutral-pressed', 'Divider, pressed', 'border', 'detail', ['seed-neutral']),
  token(
    'border-control',
    'Control border',
    'border',
    'core',
    ['seed-neutral'],
    [{ on: 'surface', lc: 45 }],
  ),
  token('border-control-hover', 'Control border, hover', 'border', 'detail', ['seed-neutral']),

  ...role('primary', 'seed-brand', 'Primary', 'core'),
  token('text-primary-hover', 'Primary text, hover', 'text', 'detail', ['text-primary']),
  token('text-primary-pressed', 'Primary text, pressed', 'text', 'detail', ['text-primary']),
  token(
    'focus',
    'Focus outline',
    'focus',
    'semantic',
    ['text-primary'],
    [{ on: 'surface', lc: 45 }],
  ),
  ...role('danger', 'seed-bad', 'Danger', 'semantic'),
  ...role('success', 'seed-ok', 'Success', 'semantic'),
  ...role('warning', 'seed-warn', 'Warning', 'semantic'),
  ...role('info', 'seed-info', 'Info', 'semantic'),
  token('bg-highlight', 'Highlighter', 'tint', 'detail', ['seed-warn', 'surface']),
  token('bg-selection', 'Selected text', 'tint', 'detail', ['seed-brand', 'surface']),

  ...accent('teal', 'Teal'),
  ...accent('purple', 'Purple'),
  ...accent('blue', 'Blue'),
  ...accent('peach', 'Peach'),

  token('chart-1', 'Chart series 1', 'chart', 'detail', ['bg-primary']),
  token('chart-2', 'Chart series 2', 'chart', 'detail', ['bg-accent-blue-strong']),
  token('chart-3', 'Chart series 3', 'chart', 'detail', ['bg-accent-purple-strong']),
  token('chart-4', 'Chart series 4', 'chart', 'detail', ['bg-accent-peach-strong']),
  token('chart-5', 'Chart series 5', 'chart', 'detail', ['bg-accent-teal-strong']),
  token('chart-6', 'Chart series 6', 'chart', 'detail', ['text-neutral-muted']),
  token('chart-seq-1', 'Chart scale, step 1', 'chart', 'detail', ['bg-primary', 'surface']),
  token('chart-seq-2', 'Chart scale, step 2', 'chart', 'detail', ['bg-primary', 'surface']),
  token('chart-seq-3', 'Chart scale, step 3', 'chart', 'detail', ['bg-primary', 'surface']),
  token('chart-seq-4', 'Chart scale, step 4', 'chart', 'detail', ['bg-primary', 'surface']),
  token('chart-seq-5', 'Chart scale, step 5', 'chart', 'detail', ['bg-primary']),
] as const satisfies readonly ColorTokenInfo[];

/** A colour token's name: `bg-primary` for `--bg-primary`. */
export type ColorToken = (typeof tokens)[number]['name'];

/**
 * Every colour token of the theme an app may set (about a hundred), in the order a settings
 * screen shows them: the seeds, the neutrals, the coloured roles, the accents and the charts.
 * A `derived` one set by hand is pinned: what reads it is computed from the pinned value.
 */
// The list names its dependencies as plain strings; the kit's tests hold that each is a token.
export const colorTokens = tokens as readonly ColorTokenInfo<ColorToken>[];

/** A seed: one value for both schemes, set in a theme's `seeds`. */
export type SeedToken = Extract<ColorToken, `seed-${string}`>;

/**
 * A token with a value per scheme, set in a theme's `light` and `dark`; set in both, `themeToCss`
 * writes them as one `light-dark(light, dark)`.
 */
export type SchemeToken = Exclude<ColorToken, SeedToken>;
