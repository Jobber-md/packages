import { parseColor } from './color.js';
import type { Rgba } from './color.js';

/* APCA 0.0.98G-4g, the version the theme's thresholds are measured with. */
const blackThreshold = 0.022;
// APCA's own exponent, written as it is there, not the square root of two.
// oxlint-disable-next-line oxc/approx-constant
const blackClamp = 1.414;
const minimumDelta = 0.0005;
const scale = 1.14;
const offset = 0.027;
const lowClip = 0.1;

const clamp = (channel: number) => Math.min(1, Math.max(0, channel));

/** The screen luminance APCA reads: each channel to the power of 2.4, no linear toe. */
function luminance({ r, g, b }: Rgba) {
  const y = 0.2126729 * clamp(r) ** 2.4 + 0.7151522 * clamp(g) ** 2.4 + 0.072175 * clamp(b) ** 2.4;

  return y < blackThreshold ? y + (blackThreshold - y) ** blackClamp : y;
}

/** A translucent colour over an opaque one, in gamma-encoded sRGB as APCA blends. */
function over(top: Rgba, bottom: Rgba): Rgba {
  const mix = (upper: number, lower: number) => upper * top.alpha + lower * (1 - top.alpha);

  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b), alpha: 1 };
}

/**
 * The APCA lightness contrast (Lc) of text on a background: positive for dark text on a light
 * background, negative for light on dark, so compare its absolute value with a threshold
 * (body text 75, a button's label 60, large text, icons and borders 45, placeholders 30).
 * Translucent colours are laid over `base` (white unless given), the background first.
 * NaN when either value isn't a colour the theme reads.
 *
 * ```ts
 * contrast('#171717', '#ffffff'); // 104.7
 * Math.abs(contrast(readTokens(el)['text-primary'], '#ededed')) >= 75;
 * ```
 */
export function contrast(text: string, background: string, base = '#ffffff') {
  const textColor = parseColor(text);
  const backgroundColor = parseColor(background);
  const baseColor = parseColor(base);

  if (!textColor || !backgroundColor || !baseColor) {
    return Number.NaN;
  }

  const opaqueBackground = over(backgroundColor, over(baseColor, { r: 1, g: 1, b: 1, alpha: 1 }));

  return lightnessContrast(over(textColor, opaqueBackground), opaqueBackground);
}

/** APCA's Lc of two opaque sRGB colours, text first: what `contrast` measures once it has them. */
export function lightnessContrast(text: Rgba, background: Rgba) {
  const textY = luminance(text);
  const backgroundY = luminance(background);

  if (Math.abs(backgroundY - textY) < minimumDelta) {
    return 0;
  }

  if (backgroundY > textY) {
    const sapc = (backgroundY ** 0.56 - textY ** 0.57) * scale;

    return sapc < lowClip ? 0 : (sapc - offset) * 100;
  }

  const sapc = (backgroundY ** 0.65 - textY ** 0.62) * scale;

  return sapc > -lowClip ? 0 : (sapc + offset) * 100;
}
