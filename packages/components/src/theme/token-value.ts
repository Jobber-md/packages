/*
 * Whether a value an app's theme gives can be written as CSS. Inside the package only: `defineTheme`
 * asks for what is in the config, `resolveTheme` for what a function of it gave.
 */
import type { SchemeColor } from './generate-colors.js';

/** What a custom property's value can't hold outside quotes and brackets: it would end there. */
function endsEarly(value: string) {
  return /[;{}]|<\//.test(value.replaceAll(/"[^"]*"|'[^']*'|url\([^)]*\)/g, ''));
}

/** Why a token's value can't be written as CSS, or undefined when it can. */
export function tokenProblem(value: unknown): string | undefined {
  if (typeof value === 'string') {
    if (value.trim() === '') {
      return 'empty';
    }

    return endsEarly(value) ? 'a value alone, without `;` or `}`' : undefined;
  }

  if (typeof value !== 'object' || value === null) {
    return 'not a value: a string, or { light, dark } for a colour';
  }

  const { light, dark } = value as Partial<SchemeColor>;

  for (const [scheme, color] of Object.entries({ light, dark })) {
    if (typeof color !== 'string' || color.trim() === '') {
      return `no colour for ${scheme}`;
    }

    if (endsEarly(color)) {
      return `${scheme} is a value alone, without \`;\` or \`}\``;
    }

    // light-dark() takes colours only: a browser drops the whole value, and says nothing.
    if (/^[+-]?[\d.]/.test(color.trim())) {
      return `${scheme} is not a colour: a length is one value for both schemes`;
    }
  }

  return undefined;
}
