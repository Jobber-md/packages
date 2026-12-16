/*
 * An app's theme as the stylesheet `jobber-theme` writes (bin/theme-files.mjs). Inside the package
 * only.
 */
import { both, block, changedTokens, changedTones, rules, scopes, shape } from './css-text.js';
import type { ThemeVariables } from './css-text.js';
import type { AppTheme } from './define-theme.js';
import type { SchemeColor } from './generate-colors.js';
import { sizeFamily } from './size-families.js';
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

/** A rule for each size of the app's own. */
function sizeRules(theme: AppTheme) {
  return Object.entries(theme.sizes ?? {}).flatMap(([name, sizes]) => {
    const family = sizeFamily(name);

    if (family === undefined) {
      return [];
    }

    const { prefix, properties, within } = family;
    // One family's properties aren't another's, so their union has no type to read by a name.
    const own: Readonly<Record<string, Readonly<Record<string, string>>>> = sizes;

    return Object.entries(own).map(([size, values]) =>
      block(
        within === undefined
          ? `[data-size='${size}']`
          : `[data-slot='${within.root}'][data-size='${size}'] [data-slot='${within.part}']`,
        Object.fromEntries(
          Object.entries(values).map(([property, value]) => [
            properties.includes(property) ? `--ui-${prefix}-${property}` : `--${property}`,
            value,
          ]),
        ),
      ),
    );
  });
}

/**
 * What differs from the kit's, in the kit's own layer, and the app's sizes outside layers: a size
 * of the kit's is in the components' layer, above the theme's.
 */
export function appThemeToCss(theme: AppTheme) {
  const resolved = under(theme);
  const kit = under();
  const scales = theme.scales ?? {};

  const layered = rules([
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
    ...changedTones(resolved, kit),
  ]);

  return rules([around('@layer theme', layered), ...sizeRules(theme)]);
}
