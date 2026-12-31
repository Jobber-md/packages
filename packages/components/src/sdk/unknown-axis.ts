import { propNames } from '#/check-variants/prop-names.js';

const known: ReadonlySet<string> = new Set(propNames);

/** The parts drawn as an `<svg>`, whose attributes are too many for the list. */
const drawings: ReadonlySet<string> = new Set(['chart-line', 'spinner']);

const said = new Set<string>();

/**
 * In development, says of a prop that no part takes that it may be an axis of the app's own, while the
 * kit has none of the app's lists. The types take it for one, since they read the lists themselves, and
 * the page would show the part without that look and without a word.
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
        `[@jobber-space/components] ${slot}: ${name}="${value}" is no prop of the part. If '${name}' is an axis of your app's own, name the file of its variants in next.config.ts: withVariants(config, './src/variants.ts').`,
      );
    }
  }
}
