import { defaultSeeds, parseTheme, themeToCss } from '@jobber-space/components/theme';
import type { ThemeSeeds } from '@jobber-space/components/theme';

import appTheme from '../../theme.config';

/*
 * The playground's own colours, chosen in its bar (components/site-colors.tsx): the seeds every
 * colour of the theme is computed from, kept in this browser. An app keeps its theme on its server
 * and writes the same CSS into its head; the playground has none, so a script in the layout puts the
 * saved CSS back before the first paint.
 */

export type Seed = keyof ThemeSeeds;

const KEY = 'playground-colors';

const STYLE_ID = 'site-colors';

/** What is kept: the seeds, and their CSS for the script, which can't compute it. */
interface Saved {
  seeds: ThemeSeeds;
  css: string;
}

const none: ThemeSeeds = {};

const listeners = new Set<() => void>();

let seeds: ThemeSeeds | undefined;

/** Over the playground's own theme, so its computed tokens follow the seeds too. */
function cssOf(value: ThemeSeeds) {
  return themeToCss(parseTheme({ mode: 'advanced', seeds: value }), { base: appTheme });
}

/** The saved seeds, what isn't a colour left out: another version of the playground wrote them. */
function load(): ThemeSeeds {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Saved> | null;
    const theme = parseTheme({ mode: 'advanced', seeds: saved?.seeds ?? {} });

    return theme.mode === 'advanced' ? (theme.seeds ?? none) : none;
  } catch {
    return none;
  }
}

function paint(css: string) {
  let style = document.getElementById(STYLE_ID);

  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.append(style);
  }

  style.textContent = css;
}

function show(next: ThemeSeeds) {
  seeds = next;
  paint(cssOf(next));

  for (const listener of listeners) {
    listener();
  }
}

function save(next: ThemeSeeds) {
  show(next);

  try {
    if (Object.keys(next).length === 0) {
      localStorage.removeItem(KEY);
    } else {
      localStorage.setItem(KEY, JSON.stringify({ seeds: next, css: cssOf(next) } satisfies Saved));
    }
  } catch {
    // No storage (a private window, a full one): the colours last until the page reloads.
  }
}

/** Another tab changed them; `key` is null when it cleared the whole storage. */
function handleStorage({ key }: StorageEvent) {
  if (key === KEY || key === null) {
    show(load());
  }
}

/** The seeds that differ from the kit's, for `useSyncExternalStore`. */
export const siteColors = {
  get: () => {
    seeds ??= load();

    return seeds;
  },

  /** The server knows no browser's choice: the kit's colours. */
  getServer: () => none,

  subscribe: (listener: () => void) => {
    if (listeners.size === 0) {
      addEventListener('storage', handleStorage);
    }

    listeners.add(listener);

    return () => {
      listeners.delete(listener);

      if (listeners.size === 0) {
        removeEventListener('storage', handleStorage);
      }
    };
  },

  /** A seed as the kit has it isn't kept, so a later change of the kit's shows. */
  set: (seed: Seed, color: string) => {
    const { [seed]: _replaced, ...rest } = siteColors.get();

    save(color.toLowerCase() === defaultSeeds[seed] ? rest : { ...rest, [seed]: color });
  },

  reset: () => {
    save(none);
  },
};

/** Runs before the first paint, in the layout: the saved CSS, as it was computed. */
export const siteColorsScript = `try{const s=JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}));if(s&&typeof s.css==='string'&&s.css){const e=document.createElement('style');e.id=${JSON.stringify(STYLE_ID)};e.textContent=s.css;document.head.append(e)}}catch{}`;
