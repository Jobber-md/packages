/*
 * Colours as the theme's functions read them: a strict grammar of CSS colour values, and their
 * sRGB. A theme comes from a user and ends up in CSS, so a value is a colour only if it is
 * written entirely of what a colour is written of: no `var()`, no `url()`, no `;` or `}`, no
 * name but `transparent`. The kit's own computed values (`color(srgb …)`, `oklab(…)`, what a
 * browser gives for `getComputedStyle(…).color`) read too, so `readTokens` and `contrast` meet.
 */

/** A colour in gamma-encoded sRGB, each channel 0–1 inside the gamut, alpha 0–1. */
export interface Rgba {
  r: number;
  g: number;
  b: number;
  alpha: number;
}

/* Longer than any colour written by hand or by a browser: anything past it is not one. */
const maxLength = 120;

const hexPattern = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/;

const functionPattern = /^(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(([^()]*)\)$/;

const numberPattern = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|deg|grad|rad|turn)?$/;

/** One argument of a colour function: a number with its unit, or `none` (zero). */
interface Arg {
  value: number;
  unit: '' | '%' | 'deg' | 'grad' | 'rad' | 'turn';
}

function parseArg(text: string): Arg | undefined {
  if (text === 'none') {
    return { value: 0, unit: '' };
  }

  const match = numberPattern.exec(text);

  if (!match) {
    return undefined;
  }

  const value = Number(match[1]);

  return Number.isFinite(value) ? { value, unit: (match[2] ?? '') as Arg['unit'] } : undefined;
}

/** A hue in degrees, whatever unit it is written in. */
function hue({ value, unit }: Arg) {
  const degrees =
    unit === 'turn'
      ? value * 360
      : unit === 'rad'
        ? (value * 180) / Math.PI
        : unit === 'grad'
          ? value * 0.9
          : value;

  return ((degrees % 360) + 360) % 360;
}

/** A number, or a percentage of `whole`. */
function amount({ value, unit }: Arg, whole: number) {
  return unit === '%' ? (value / 100) * whole : value;
}

function alphaOf(arg: Arg | undefined) {
  return arg === undefined ? 1 : Math.min(1, Math.max(0, amount(arg, 1)));
}

/** Linear light to sRGB's gamma, sign kept for out-of-gamut values. */
export function encode(linear: number) {
  const magnitude = Math.abs(linear);
  const encoded =
    magnitude <= 0.0031308 ? magnitude * 12.92 : 1.055 * magnitude ** (1 / 2.4) - 0.055;

  return Math.sign(linear) * encoded;
}

/** sRGB's gamma to linear light, sign kept. */
export function decode(encoded: number) {
  const magnitude = Math.abs(encoded);
  const linear = magnitude <= 0.04045 ? magnitude / 12.92 : ((magnitude + 0.055) / 1.055) ** 2.4;

  return Math.sign(encoded) * linear;
}

type Vector = [number, number, number];

type Matrix = [Vector, Vector, Vector];

function multiply(matrix: Matrix, [x, y, z]: Vector): Vector {
  return [
    matrix[0][0] * x + matrix[0][1] * y + matrix[0][2] * z,
    matrix[1][0] * x + matrix[1][1] * y + matrix[1][2] * z,
    matrix[2][0] * x + matrix[2][1] * y + matrix[2][2] * z,
  ];
}

/* The matrices of CSS Color 4's sample code. */
const xyzD65ToLinearSrgb: Matrix = [
  [3.2409699419045226, -1.537383177570094, -0.4986107602930034],
  [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559],
  [0.05563007969699366, -0.20397695888897652, 1.0569715142428786],
];

const xyzD50ToD65: Matrix = [
  [0.955473421488075, -0.02309845494876471, 0.06325924320057072],
  [-0.0283697093338637, 1.0099953980813041, 0.021041441191917323],
  [0.012314014864481998, -0.020507649298898964, 1.330365926242124],
];

const linearP3ToXyzD65: Matrix = [
  [0.4865709486482162, 0.26566769316909306, 0.1982172852343625],
  [0.2289745640697488, 0.6917385218365064, 0.079286914093745],
  [0, 0.04511338185890264, 1.043944368900976],
];

function fromLinear([r, g, b]: Vector, alpha: number): Rgba {
  return { r: encode(r), g: encode(g), b: encode(b), alpha };
}

function fromOklab(l: number, a: number, b: number, alpha: number): Rgba {
  const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return fromLinear(
    [
      4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
      -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
      -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short,
    ],
    alpha,
  );
}

function fromLab(lightness: number, a: number, b: number, alpha: number): Rgba {
  const epsilon = 216 / 24389;
  const kappa = 24389 / 27;
  const fy = (lightness + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const x = fx ** 3 > epsilon ? fx ** 3 : (116 * fx - 16) / kappa;
  const y = lightness > kappa * epsilon ? fy ** 3 : lightness / kappa;
  const z = fz ** 3 > epsilon ? fz ** 3 : (116 * fz - 16) / kappa;
  const d50: Vector = [x * 0.9642956764295677, y, z * 0.8251046025104602];

  return fromLinear(multiply(xyzD65ToLinearSrgb, multiply(xyzD50ToD65, d50)), alpha);
}

function fromHsl(h: number, s: number, l: number, alpha: number): Rgba {
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;

    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };

  return { r: channel(0), g: channel(8), b: channel(4), alpha };
}

function fromHwb(h: number, white: number, black: number, alpha: number): Rgba {
  if (white + black >= 1) {
    const grey = white / (white + black);

    return { r: grey, g: grey, b: grey, alpha };
  }

  const pure = fromHsl(h, 1, 0.5, alpha);
  const scale = 1 - white - black;

  return {
    r: pure.r * scale + white,
    g: pure.g * scale + white,
    b: pure.b * scale + white,
    alpha,
  };
}

function fromHex(hex: string): Rgba {
  const digits =
    hex.length <= 5
      ? Array.from(hex.slice(1), (digit) => digit + digit)
      : (hex.slice(1).match(/../g) ?? []);
  const [r = 0, g = 0, b = 0, alpha = 255] = digits.map((pair) => Number.parseInt(pair, 16));

  return { r: r / 255, g: g / 255, b: b / 255, alpha: alpha / 255 };
}

function fromFunction(name: string, body: string): Rgba | undefined {
  const commas = body.split(',').length - 1;

  // The legacy syntax, `rgb(1, 2, 3)` or `rgba(1, 2, 3, 0.5)`: commas between every argument and no slash.
  if (commas > 0 && (commas < 2 || commas > 3 || body.includes('/') || /,\s*,/.test(body))) {
    return undefined;
  }

  const legacy = commas === 3 ? body.replace(/,([^,]*)$/, '/$1') : body;

  // The legacy syntax's commas are spaces here: `rgb(1, 2, 3)` reads as `rgb(1 2 3)`.
  const [channelsText = '', alphaText, extra] = legacy.replaceAll(',', ' ').split('/');

  if (extra !== undefined) {
    return undefined;
  }

  const words = channelsText.trim().split(/\s+/);
  const space = name === 'color' ? words.shift() : undefined;
  const args = words.map(parseArg);
  const alphaArg = alphaText === undefined ? undefined : parseArg(alphaText.trim());

  if (
    args.length !== 3 ||
    args.some((arg) => arg === undefined) ||
    (alphaText !== undefined && alphaArg === undefined)
  ) {
    return undefined;
  }

  const [x, y, z] = args as [Arg, Arg, Arg];
  const alpha = alphaOf(alphaArg);

  switch (name) {
    case 'rgb':
    case 'rgba':
      return { r: amount(x, 255) / 255, g: amount(y, 255) / 255, b: amount(z, 255) / 255, alpha };
    case 'hsl':
    case 'hsla':
      return fromHsl(hue(x), amount(y, 100) / 100, amount(z, 100) / 100, alpha);
    case 'hwb':
      return fromHwb(hue(x), amount(y, 100) / 100, amount(z, 100) / 100, alpha);
    case 'lab':
      return fromLab(amount(x, 100), amount(y, 125), amount(z, 125), alpha);
    case 'lch': {
      const chroma = amount(y, 150);
      const angle = (hue(z) * Math.PI) / 180;

      return fromLab(amount(x, 100), chroma * Math.cos(angle), chroma * Math.sin(angle), alpha);
    }
    case 'oklab':
      return fromOklab(amount(x, 1), amount(y, 0.4), amount(z, 0.4), alpha);
    case 'oklch': {
      const chroma = amount(y, 0.4);
      const angle = (hue(z) * Math.PI) / 180;

      return fromOklab(amount(x, 1), chroma * Math.cos(angle), chroma * Math.sin(angle), alpha);
    }
    default: {
      // color(<space> …): its channels are 0–1, or percentages of 1.
      const channels: Vector = [amount(x, 1), amount(y, 1), amount(z, 1)];

      if (space === 'srgb') {
        return { r: channels[0], g: channels[1], b: channels[2], alpha };
      }

      if (space === 'srgb-linear') {
        return fromLinear(channels, alpha);
      }

      if (space === 'display-p3') {
        const linear = channels.map(decode) as Vector;

        return fromLinear(multiply(xyzD65ToLinearSrgb, multiply(linearP3ToXyzD65, linear)), alpha);
      }

      return undefined;
    }
  }
}

/**
 * A colour value as the theme writes it, trimmed and in lower case, or undefined when it isn't
 * one the grammar above reads.
 */
export function normalizeColor(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const color = value.trim().toLowerCase().replaceAll(/\s+/g, ' ');

  return color.length <= maxLength && parseColor(color) ? color : undefined;
}

/** The sRGB of a colour value, or undefined when it isn't one. */
export function parseColor(value: string): Rgba | undefined {
  const color = value.trim().toLowerCase();

  if (color.length > maxLength) {
    return undefined;
  }

  if (color === 'transparent') {
    return { r: 0, g: 0, b: 0, alpha: 0 };
  }

  if (hexPattern.test(color)) {
    return fromHex(color);
  }

  const match = functionPattern.exec(color);
  const parsed = match ? fromFunction(match[1] as string, match[2] as string) : undefined;

  return parsed && [parsed.r, parsed.g, parsed.b, parsed.alpha].every(Number.isFinite)
    ? parsed
    : undefined;
}
