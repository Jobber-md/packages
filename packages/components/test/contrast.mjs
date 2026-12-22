/*
 * APCA's lightness contrast, for the test that holds the default colours' (default-theme.test.mjs).
 * It reads what themes/default.css is written in: `#rrggbb` and `rgb(r g b / alpha)`.
 */

/* APCA 0.0.98G-4g, the version the theme's thresholds are measured with. */
const blackThreshold = 0.022;
// APCA's own exponent, written as it is there, not the square root of two.
// oxlint-disable-next-line oxc/approx-constant
const blackClamp = 1.414;
const minimumDelta = 0.0005;
const scale = 1.14;
const offset = 0.027;
const lowClip = 0.1;

const white = [1, 1, 1, 1];

/** A colour's channels and alpha, each from 0 to 1, or nothing for any other syntax. */
function parse(color) {
  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color);

  if (hex) {
    return [...hex.slice(1).map((channel) => Number.parseInt(channel, 16) / 255), 1];
  }

  const rgb = /^rgb\((\d+) (\d+) (\d+)(?: \/ ([\d.]+))?\)$/.exec(color);

  return rgb && [...rgb.slice(1, 4).map((channel) => Number(channel) / 255), Number(rgb[4] ?? 1)];
}

/** The screen luminance APCA reads: each channel to the power of 2.4, no linear toe. */
function luminance([r, g, b]) {
  const y = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;

  return y < blackThreshold ? y + (blackThreshold - y) ** blackClamp : y;
}

/** A translucent colour over an opaque one, in gamma-encoded sRGB as APCA blends. */
function over(top, bottom) {
  const alpha = top[3];

  return [...top.slice(0, 3).map((channel, i) => channel * alpha + bottom[i] * (1 - alpha)), 1];
}

/**
 * The Lc of text on a background: positive for dark on light, negative for light on dark.
 * Translucent colours are laid over `base`, the background first. NaN for a syntax it can't read.
 */
export function contrast(text, background, base = '#ffffff') {
  const colors = [text, background, base].map(parse);

  if (colors.some((color) => !color)) {
    return Number.NaN;
  }

  const ground = over(colors[1], over(colors[2], white));
  const textY = luminance(over(colors[0], ground));
  const groundY = luminance(ground);

  if (Math.abs(groundY - textY) < minimumDelta) {
    return 0;
  }

  if (groundY > textY) {
    const sapc = (groundY ** 0.56 - textY ** 0.57) * scale;

    return sapc < lowClip ? 0 : (sapc - offset) * 100;
  }

  const sapc = (groundY ** 0.65 - textY ** 0.62) * scale;

  return sapc > -lowClip ? 0 : (sapc + offset) * 100;
}
