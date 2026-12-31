'use client';

import {
  BookOpenIcon,
  Building2Icon,
  CircleUserRoundIcon,
  ClipboardCheckIcon,
  HomeIcon,
  SearchIcon,
  SettingsIcon,
  UsersRoundIcon,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenuBadge,
  SidebarPage,
  SidebarProvider,
  SidebarSection,
  SidebarSections,
  SidebarTrigger,
  useSidebar,
} from '@jobber-space/components/sidebar';
import type { SidebarInsetProps, SidebarProps } from '@jobber-space/components/sidebar';

const labels: Record<string, string> = {
  home: 'Home',
  tests: 'Tests · All tests',
  review: 'Tests · To review',
  archive: 'Tests · Archive',
  categories: 'Knowledge base · Categories',
  topics: 'Knowledge base · Topics',
  people: 'People',
  settings: 'Settings',
};

/** What the page beside the menu knows: the pages hidden or not, a phone or not. */
function PageState({ current }: { current: string }) {
  const { collapsed, isMobile } = useSidebar();

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      <dt className="text-neutral-muted">Current</dt>
      <dd>{labels[current] ?? current}</dd>
      <dt className="text-neutral-muted">Pages hidden</dt>
      <dd>{collapsed ? 'yes' : 'no'}</dd>
      <dt className="text-neutral-muted">Phone (drawer)</dt>
      <dd>{isMobile ? 'yes' : 'no'}</dd>
    </dl>
  );
}

/**
 * The sidebar in two parts, in a page-sized frame: a section that is a page, two with a column, one
 * with a single page, which has none. The buttons and Cmd/Ctrl+B hide the column (kept, as in the
 * apps); on a phone it is one drawer.
 */
export function SidebarPagesDemo({
  variant,
  side,
  inset,
  badge,
  team,
  footer,
}: {
  variant: SidebarProps['variant'];
  side: 'start' | 'end';
  inset: SidebarInsetProps['variant'];
  badge: boolean;
  team: boolean;
  footer: boolean;
}) {
  const [current, setCurrent] = useState('tests');
  const opens = (page: string) => ({ onClick: () => setCurrent(page) });

  return (
    // The provider's side is read once: a new one mounts afresh.
    <SidebarProvider key={side} side={side} collapsible="pages">
      <div className="flex h-112 w-full max-w-3xl overflow-hidden rounded-lg border border-neutral bg-surface-page">
        <Sidebar aria-label="Main" drawerLabel="Menu" variant={variant}>
          <SidebarHeader>
            <Button variant="soft" aria-label="Training centre, change the company">
              <Building2Icon aria-hidden />
            </Button>
            <Button variant="ghost" aria-label="Search">
              <SearchIcon aria-hidden />
            </Button>
          </SidebarHeader>

          <SidebarSections current={current}>
            <SidebarSection
              value="home"
              label="Home"
              icon={<HomeIcon aria-hidden />}
              {...opens('home')}
            />
            <SidebarSection
              value="tests"
              label="Tests"
              tooltip={badge ? 'Tests, 4 to review' : undefined}
              icon={<ClipboardCheckIcon aria-hidden />}
              {...opens('tests')}
            >
              <SidebarPage value="tests" {...opens('tests')}>
                All tests
              </SidebarPage>
              <SidebarPage value="review" {...opens('review')}>
                To review
                {badge && <SidebarMenuBadge>4</SidebarMenuBadge>}
              </SidebarPage>
              <SidebarPage value="archive" {...opens('archive')}>
                Archive
              </SidebarPage>
            </SidebarSection>
            <SidebarSection
              value="library"
              label="Knowledge base"
              icon={<BookOpenIcon aria-hidden />}
              {...opens('categories')}
            >
              <SidebarPage value="categories" {...opens('categories')}>
                Categories
              </SidebarPage>
              <SidebarPage value="topics" {...opens('topics')}>
                Topics
              </SidebarPage>
            </SidebarSection>
            {team && (
              <SidebarSection
                value="team"
                label="Team"
                icon={<UsersRoundIcon aria-hidden />}
                {...opens('people')}
              >
                <SidebarPage value="people" {...opens('people')}>
                  People
                </SidebarPage>
              </SidebarSection>
            )}
            <SidebarSection
              value="settings"
              label="Settings"
              icon={<SettingsIcon aria-hidden />}
              {...opens('settings')}
            />
          </SidebarSections>

          {footer && (
            <SidebarFooter>
              <Button variant="ghost" aria-label="Ana’s account">
                <CircleUserRoundIcon aria-hidden />
              </Button>
            </SidebarFooter>
          )}
        </Sidebar>

        <SidebarInset variant={inset} className="gap-4 p-4">
          <div className="flex items-center gap-3">
            <SidebarTrigger label="Open the menu" />
            <span className="text-md font-medium">{labels[current] ?? current}</span>
          </div>
          <PageState current={current} />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
