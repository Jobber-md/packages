'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { cn } from '@jobber-space/components/utils';

import { componentHref, storiesByCategory } from '#/catalog/catalog';
import { foundations } from '#/foundations/foundations';

function NavLink({
  href,
  current,
  children,
}: {
  href: string;
  current: boolean;
  children: string;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'block truncate rounded-md px-2 py-1.5 text-sm text-neutral-muted',
        'hover:bg-neutral-subtle hover:text-neutral',
        current &&
          'bg-primary-subtle font-medium text-primary hover:bg-primary-subtle hover:text-primary',
      )}
    >
      {children}
    </Link>
  );
}

function NavGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="flex flex-col gap-1">
      <p className="px-2 text-xs font-medium text-neutral-subtle">{title}</p>
      <ul className="flex flex-col">{children}</ul>
    </li>
  );
}

/**
 * The list beside every page from a laptop's width: the components with a page of their own
 * by category, then the foundations (the theme). On a phone the index is it.
 */
export function PlaygroundNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Components"
      className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-sidebar shrink-0 overflow-y-auto border-r border-neutral px-3 py-5 lg:block"
    >
      <ul className="flex flex-col gap-5">
        {storiesByCategory().map((group) => (
          <NavGroup key={group.category} title={group.title}>
            {group.stories.map((story) => {
              const href = componentHref(story.slug);

              return (
                <li key={story.slug}>
                  <NavLink href={href} current={pathname === href}>
                    {story.name}
                  </NavLink>
                </li>
              );
            })}
          </NavGroup>
        ))}
        <NavGroup title="Foundations">
          {foundations.map((entry) => (
            <li key={entry.slug}>
              <NavLink href={`/${entry.slug}`} current={pathname === `/${entry.slug}`}>
                {entry.title}
              </NavLink>
            </li>
          ))}
        </NavGroup>
      </ul>
    </nav>
  );
}
