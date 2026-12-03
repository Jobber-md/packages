import type { EmailTheme } from '../theme.js';

/** A logo for a letter: where it is, and its size or any size in its ratio. */
export interface EmailLogo {
  /** A PNG on an address anyone can open: `https://example.com/email-logo.png`. */
  url: string;
  width: number;
  height: number;
}

/** A wide logo is drawn this tall… */
const LOGO_HEIGHT = 32;

/** …a square or tall one up to this, or it would be a speck… */
const LOGO_MAX_HEIGHT = 40;

/** …and none wider than this: a very wide one gets lower instead. */
const LOGO_MAX_WIDTH = 160;

/**
 * The box a letter draws the logo in, in the logo's own ratio: a client that ignores
 * CSS (Outlook draws by the `width` and `height` attributes) can't stretch it then.
 * From 2 : 1 down the box grows taller, up to 40 px, and narrower: 4 : 1 is 128 × 32,
 * a square 40 × 40, 1 : 2 is 20 × 40. A logo of unknown size gets a square box.
 */
export function emailLogoBox({ width, height }: Pick<EmailLogo, 'width' | 'height'>) {
  const ratio = width > 0 && height > 0 ? width / height : 1;
  const tall = Math.min(LOGO_MAX_HEIGHT, Math.max(LOGO_HEIGHT, (LOGO_HEIGHT * 2) / ratio));

  if (tall * ratio <= LOGO_MAX_WIDTH) {
    return { width: Math.max(1, Math.round(tall * ratio)), height: Math.round(tall) };
  }

  return { width: LOGO_MAX_WIDTH, height: Math.max(1, Math.round(LOGO_MAX_WIDTH / ratio)) };
}

/**
 * The logo at the top of the card. A PNG by URL: Gmail shows neither SVG nor `data:` images;
 * best on the card's own background, or a client's dark mode shows its edges.
 */
export function createLogo({ colors, fontFamily }: EmailTheme) {
  return function Logo({ logo, alt }: { logo: EmailLogo; alt: string }) {
    const box = emailLogoBox(logo);

    return (
      <div style={{ margin: '0 0 24px' }}>
        {/* fetchPriority="low" stops React from adding a <link rel="preload"> to the head. */}
        <img
          src={logo.url}
          alt={alt}
          fetchPriority="low"
          width={box.width}
          height={box.height}
          style={{
            display: 'block',
            width: box.width,
            height: box.height,
            border: 0,
            fontFamily,
            fontSize: 20,
            color: colors.primaryText,
          }}
        />
      </div>
    );
  };
}
