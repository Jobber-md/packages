'use client';

import { useSyncExternalStore } from 'react';
import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';

import { flagSource, flagStore } from './flag.core.js';
import { flagStyles } from './flag.styles.js';

const styles = flagStyles();

export type FlagProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** The country's ISO 3166-1 alpha-2 code, `MD`, in either case. */
  code: string;
};

/**
 * A country's flag (country-flag-icons, MIT), a picture beside the country's name: hidden from
 * screen readers, as the name says it. Its frame renders on the server; the flags come in
 * one chunk the first time one shows, and every flag on the page after it. A code with no
 * flag keeps the empty frame.
 *
 * ```tsx
 * <Flag code="PT" /> Portugal
 * ```
 */
export function Flag({ code, className, ...props }: FlagProps) {
  const flags = useSyncExternalStore(flagStore.subscribe, flagStore.get, flagStore.getServer);
  const svg = flags?.[code.toUpperCase()];

  return (
    <span data-slot="flag" aria-hidden className={cn(styles.root(), className)} {...props}>
      {svg ? <img src={flagSource(svg)} alt="" className={styles.image()} /> : null}
    </span>
  );
}
