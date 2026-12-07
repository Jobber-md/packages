/*
 * The flags, from country-flag-icons (MIT): every country's 3:2 SVG as a string, about 45 KB
 * gzipped all together. They come in one chunk of their own, loaded the first time a flag
 * shows in the browser, so a page without one never loads them; the server renders the
 * frame only. A store outside React that Flag subscribes to, so the flags arrive without a
 * provider whose value changes after hydration.
 */

type Flags = Readonly<Record<string, string>>;

let flags: Flags | undefined;
let loading: Promise<void> | undefined;
const listeners = new Set<() => void>();

/** Loads the flags once; a failure leaves the frames empty and lets a later flag try again. */
function load() {
  loading ??= import('country-flag-icons/string/3x2').then(
    (module) => {
      flags = { ...module };

      for (const listener of listeners) {
        listener();
      }
    },
    () => {
      loading = undefined;
    },
  );
}

export const flagStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    load();

    return () => listeners.delete(listener);
  },
  /** The flags once loaded, `undefined` before. */
  get: () => flags,
  /** Always nothing on the server: the first render in the browser matches it. */
  getServer: (): Flags | undefined => undefined,
};

/** A flag as an image's source: a data URL, so the SVGs' own ids never meet in the page. */
export function flagSource(svg: string) {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
