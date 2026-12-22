/*
 * An app's theme as the stylesheet `jobber-theme` writes (bin/theme-files.mjs). Inside the package
 * only.
 */
import { both, block, changedTokens, rules, scopes, shape } from './css-text.js';
import type { ThemeVariables } from './css-text.js';
import type { AppTheme } from './define-theme.js';
import type { SchemeColor } from './generate-colors.js';
import { under } from './theme-to-css.js';

/**
 * The steps the kit sets to nothing for a reader who asks for less motion (tokens.css): an app's own
 * stand only for the others, or they would bring the motion back.
 */
const motion = /^(?:transition-duration-|scale-press$)/;

const indent = (css: string) => css.replaceAll(/^(?=.)/gm, '  ');

const around = (rule: string, css: string) => (css === '' ? '' : `${rule} {\n${indent(css)}\n}`);

/** Values by name as custom properties. */
function variables(
  values: Readonly<Record<string, string | SchemeColor | undefined>>,
  only: (name: string) => boolean = () => true,
): ThemeVariables {
  const result: ThemeVariables = {};

  for (const [name, value] of Object.entries(values)) {
    if (value !== undefined && only(name)) {
      result[`--${name}`] = both(value);
    }
  }

  return result;
}

/** What differs from the kit's, in the kit's own layer. */
export function appThemeToCss(theme: AppTheme) {
  const resolved = under(theme);
  const kit = under();
  const scales = theme.scales ?? {};

  return around(
    '@layer theme',
    rules([
      block(scopes, {
        ...shape(theme),
        ...variables(scales, (name) => !motion.test(name)),
        ...changedTokens(resolved, kit),
        ...variables(theme.components ?? {}),
      }),
      around(
        '@media (prefers-reduced-motion: no-preference)',
        block(
          scopes,
          variables(scales, (name) => motion.test(name)),
        ),
      ),
    ]),
  );
}
