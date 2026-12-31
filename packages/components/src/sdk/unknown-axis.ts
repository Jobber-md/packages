import { propNames } from '#/check-variants/prop-names.js';

const known: ReadonlySet<string> = new Set(propNames);

/** The parts drawn in an `<svg>`, whose attributes are too many for the list. */
const drawings: ReadonlySet<string> = new Set(['chart-line', 'diagram-edge', 'spinner']);

const said = new Set<string>();

/**
 * In development, says of a prop that no part takes that it is an axis of the app's, while the kit has
 * none of the app's lists. The types take it for one, since they read the lists themselves, and the page
 * would show the part without that look and without a word.
 */
export function warnOfUnknownAxis(slot: string, props: object): void {
  if (drawings.has(slot)) {
    return;
  }

  for (const [name, value] of Object.entries(props)) {
    const id = `${slot} ${name}`;

    if (typeof value === 'string' && /^[a-z]+$/.test(name) && !known.has(name) && !said.has(id)) {
      said.add(id);
      console.error(
        `[@jobber-space/components] ${slot}: ${name}="${value}" is no prop of the part. If '${name}' is in your app's list of variants, name its file in next.config.ts: withVariants(config, './src/variants.ts').`,
      );
    }
  }
}
