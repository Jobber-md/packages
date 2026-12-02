import type { ComponentProps } from 'react';

import { cn } from '@jobber-space/components/utils';

import { foundation } from './foundations';
import type { FoundationSlug } from './foundations';

/** A foundation's page: its title from the list, then its content. */
export function FoundationPage({
  slug,
  className,
  children,
  ...props
}: ComponentProps<'main'> & { slug: FoundationSlug }) {
  return (
    <main
      data-slot="foundation-page"
      className={cn('@container mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8', className)}
      {...props}
    >
      <h1 className="text-heading-1 text-neutral">{foundation(slug).title}</h1>
      {children}
    </main>
  );
}
