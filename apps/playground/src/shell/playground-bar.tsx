import { BoxesIcon } from 'lucide-react';
import Link from 'next/link';

import { IconTile } from '@jobber-space/components/icon-tile';

import { SiteColors } from '#/components/site-colors';
import { ThemeSwitch } from '#/components/theme-switch';

import { PlaygroundSearch } from './playground-search';

/** The bar over every page: the way home, the search, the site's colours and the theme. */
export function PlaygroundBar() {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-neutral bg-surface px-4">
      <Link
        href="/"
        className="flex items-center gap-2.5 rounded-md text-md font-semibold text-neutral"
      >
        <IconTile variant="solid" tone="primary" size="sm">
          <BoxesIcon aria-hidden />
        </IconTile>
        Playground
        <span className="font-mono text-xs font-normal text-neutral-muted max-sm:hidden">
          @jobber-space/components
        </span>
      </Link>
      <div className="flex-1" />
      <PlaygroundSearch />
      <div className="flex items-center gap-1">
        <SiteColors />
        <ThemeSwitch />
      </div>
    </header>
  );
}
