/** A letter's colours, any CSS colour a mail client reads: hex is the safe one. */
export interface EmailColors {
  /** Around the card, and behind a code. */
  page: string;
  card: string;
  /** The card's border. */
  border: string;
  text: string;
  /** Secondary text. */
  muted: string;
  /** The small print under the card. */
  subtle: string;
  /** The button's background. */
  primary: string;
  /** The button's label. */
  onPrimary: string;
  /** Links, and the logo's text while its image is blocked. */
  primaryText: string;
}

export interface EmailTheme {
  colors: EmailColors;
  fontFamily: string;
  /** The font of a one-time code. */
  codeFontFamily: string;
}

/** What a project sets of the theme; what is left out, or undefined, keeps its default. */
export interface EmailThemeOverrides {
  colors?: { [Name in keyof EmailColors]?: string | undefined } | undefined;
  fontFamily?: string | undefined;
  codeFontFamily?: string | undefined;
}

/**
 * The light theme of @jobber-space/components as it is without a company's colour, in plain
 * values: mail clients read neither CSS variables nor stylesheets reliably, so every style is
 * inline. No dark variant: Gmail and Outlook recolour mail in dark mode themselves.
 *
 * System fonts: web fonts load in few mail clients.
 */
export const defaultEmailTheme: EmailTheme = {
  colors: {
    page: '#f4f4f4', // surface-page
    card: '#ffffff', // surface
    border: '#eaeaea', // border-neutral, on the card
    text: '#171717', // text-neutral
    muted: '#4d4d4d', // text-neutral-muted
    subtle: '#858585', // text-neutral-subtle
    primary: '#64748b', // bg-primary
    onPrimary: '#ffffff', // text-on-primary
    primaryText: '#4a5667', // text-primary
  },
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  codeFontFamily: "ui-monospace, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace",
};

/** The values that are set over the defaults. */
function withDefaults<T extends object>(
  defaults: T,
  values: { [Key in keyof T]?: T[Key] | undefined } | undefined,
): T {
  const set = Object.entries(values ?? {}).filter(([, value]) => value !== undefined);

  return { ...defaults, ...Object.fromEntries(set) };
}

export function emailTheme(overrides?: EmailThemeOverrides): EmailTheme {
  const { colors, ...fonts } = overrides ?? {};
  const { colors: defaultColors, ...defaultFonts } = defaultEmailTheme;

  return {
    colors: withDefaults(defaultColors, colors),
    ...withDefaults(defaultFonts, fonts),
  };
}
