import { setMessageResolver } from '@jobber-space/i18n';

/*
 * Who writes a message made by `m()` in this page (`setMessageResolver`, the engine's one per
 * page): every LocaleProvider mounted adds its translator's, with how deep it sits, and the
 * deepest one writes them. A nested provider that unmounts gives the way back to the one above
 * it instead of clearing it for the whole page. Effects run children first, so the order in
 * which they add can't say who is deeper: their depth does.
 */

type Resolve = (descriptor: string) => string;

const mounted: { depth: number; resolve: Resolve }[] = [];

function apply(): void {
  let deepest: (typeof mounted)[number] | undefined;

  for (const entry of mounted) {
    if (!deepest || entry.depth >= deepest.depth) {
      deepest = entry;
    }
  }

  setMessageResolver(deepest?.resolve);
}

/** A provider's resolver at its depth (0 for the root's); the function it returns removes it. */
export function addMessageResolver(depth: number, resolve: Resolve): () => void {
  const entry = { depth, resolve };

  mounted.push(entry);
  apply();

  return () => {
    mounted.splice(mounted.indexOf(entry), 1);
    apply();
  };
}
