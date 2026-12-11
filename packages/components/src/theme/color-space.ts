/*
 * The colour spaces generateColors works in: OKLab and OKLCH for lightness and hue, sRGB for what
 * the theme writes. Inside the package only; `color.ts` reads colours, this moves between them.
 */
import { decode, encode } from './color.js';
import type { Rgba } from './color.js';

type Lab = [number, number, number];

/** A colour in OKLCH: lightness 0–1, chroma from 0, hue in degrees. */
export interface Oklch {
  l: number;
  c: number;
  h: number;
}

export const white: Rgba = { r: 1, g: 1, b: 1, alpha: 1 };

export const black: Rgba = { r: 0, g: 0, b: 0, alpha: 1 };

export function toOklab({ r, g, b }: Rgba): Lab {
  const red = decode(r);
  const green = decode(g);
  const blue = decode(b);
  const long = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const medium = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const short = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);

  return [
    0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short,
    1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short,
    0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short,
  ];
}

/** An OKLab colour in sRGB, unclipped: a channel outside 0–1 is outside the gamut. */
export function fromOklab([l, a, b]: Lab, alpha = 1): Rgba {
  const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return {
    r: encode(4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short),
    g: encode(-1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short),
    b: encode(-0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short),
    alpha,
  };
}

export function toOklch(color: Rgba): Oklch {
  const [l, a, b] = toOklab(color);
  const c = Math.hypot(a, b);
  const h = c < 1e-6 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;

  return { l, c, h };
}

function oklchToRgb({ l, c, h }: Oklch, alpha = 1) {
  const radians = (h * Math.PI) / 180;

  return fromOklab([l, c * Math.cos(radians), c * Math.sin(radians)], alpha);
}

function inGamut({ r, g, b }: Rgba) {
  return [r, g, b].every((channel) => channel >= -1e-6 && channel <= 1 + 1e-6);
}

/** Each channel held to 0–1, as CSS clips a colour it can't show. */
export function clip({ r, g, b, alpha }: Rgba): Rgba {
  const hold = (channel: number) => Math.min(1, Math.max(0, channel));

  return { r: hold(r), g: hold(g), b: hold(b), alpha };
}

/**
 * An OKLCH colour in sRGB, its lightness and hue kept: one outside the gamut loses chroma until it
 * fits, as CSS Color 4 maps a colour it can't show, rather than having a channel cut off.
 */
export function fromOklch(color: Oklch, alpha = 1): Rgba {
  const direct = oklchToRgb(color, alpha);

  if (inGamut(direct)) {
    return clip(direct);
  }

  let low = 0;
  let high = color.c;

  for (let step = 0; step < 24; step += 1) {
    const middle = (low + high) / 2;

    if (inGamut(oklchToRgb({ ...color, c: middle }, alpha))) {
      low = middle;
    } else {
      high = middle;
    }
  }

  return clip(oklchToRgb({ ...color, c: low }, alpha));
}

/** `color-mix(in oklab, first weight, second)`, both opaque: `weight` is the first's share, 0–1. */
export function mix(first: Rgba, second: Rgba, weight: number): Rgba {
  const [l1, a1, b1] = toOklab(first);
  const [l2, a2, b2] = toOklab(second);
  const share = (x: number, y: number) => x * weight + y * (1 - weight);

  return clip(fromOklab([share(l1, l2), share(a1, a2), share(b1, b2)]));
}

/** Each channel rounded to the 8 bits a hex colour holds, so a value is measured as it is written. */
export function round({ r, g, b, alpha }: Rgba): Rgba {
  const step = (channel: number) => Math.round(Math.min(1, Math.max(0, channel)) * 255) / 255;

  return { r: step(r), g: step(g), b: step(b), alpha: Math.round(alpha * 1000) / 1000 };
}

/** A colour as the theme writes it: `#rrggbb` when opaque, `rgb(r g b / a)` when not. */
export function format(color: Rgba) {
  const { r, g, b, alpha } = round(color);
  const bytes = [r, g, b].map((channel) => Math.round(channel * 255));

  if (alpha >= 1) {
    return `#${bytes.map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  }

  return `rgb(${bytes.join(' ')} / ${alpha})`;
}
