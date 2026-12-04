'use client';

import {
  BookOpenIcon,
  ClipboardCheckIcon,
  FolderIcon,
  HomeIcon,
  LayersIcon,
  SettingsIcon,
  TagsIcon,
  UsersRoundIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';

import {
  Sidebar,
  SidebarBrand,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuLabel,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarMenuSubPanel,
  SidebarNav,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@jobber-space/components/sidebar';
import { cn } from '@jobber-space/components/utils';

const library = [
  { value: 'library-categories', label: 'Categories', icon: FolderIcon },
  { value: 'library-topics', label: 'Topics', icon: TagsIcon },
];

const labels: Record<string, string> = {
  home: 'Home',
  tests: 'Tests',
  library: 'Knowledge base',
  'library-categories': 'Knowledge base · Categories',
  'library-topics': 'Knowledge base · Topics',
  people: 'People',
  settings: 'Settings',
};

function Item({
  value,
  label,
  icon: Icon,
  badge,
  onOpen,
}: {
  value: string;
  label: string;
  icon: LucideIcon;
  badge?: number | undefined;
  onOpen: (value: string) => void;
}) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        value={value}
        tooltip={badge ? `${label}, ${badge} to review` : label}
        onClick={() => onOpen(value)}
      >
        <Icon aria-hidden />
        <SidebarMenuLabel>{label}</SidebarMenuLabel>
        {badge ? (
          <>
            <SidebarMenuBadge>{badge}</SidebarMenuBadge>
            <span className="sr-only">, {badge} to review</span>
          </>
        ) : null}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

/** What the page beside the sidebar knows: collapsed or not, a phone or not. */
function PageState({ current }: { current: string }) {
  const { collapsed, isMobile } = useSidebar();

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      <dt className="text-neutral-muted">Current</dt>
      <dd>{labels[current] ?? current}</dd>
      <dt className="text-neutral-muted">Collapsed</dt>
      <dd>{collapsed ? 'yes' : 'no'}</dd>
      <dt className="text-neutral-muted">Phone (drawer)</dt>
      <dd>{isMobile ? 'yes' : 'no'}</dd>
    </dl>
  );
}

/**
 * The sidebar in a page-sized frame of its own, beside a stand-in page with the trigger. The
 * trigger and Cmd/Ctrl+B fold it to its icon strip (kept, as in the apps); on a phone it is
 * a drawer from its side.
 */
export function SidebarDemo({
  variant,
  side,
  collapsible,
  subItems,
  badge,
  team,
  footer,
}: {
  variant: 'floating' | 'flush';
  side: 'start' | 'end';
  collapsible: 'icon' | 'none';
  subItems: boolean;
  badge: boolean;
  team: boolean;
  footer: boolean;
}) {
  const [current, setCurrent] = useState('home');
  const [expanded, setExpanded] = useState<string[]>(['library']);

  const inLibrary = library.some((item) => item.value === current);

  return (
    // The provider's side and folding are read once: a new one mounts afresh.
    <SidebarProvider key={`${side}-${collapsible}`} side={side} collapsible={collapsible}>
      <div
        className={cn(
          'flex h-112 w-full max-w-3xl overflow-hidden rounded-lg border border-neutral bg-surface-page',
          variant === 'floating' && 'gap-2',
          side === 'end' && 'flex-row-reverse',
        )}
      >
        <Sidebar aria-label="Main" drawerLabel="Main" variant={variant}>
          <SidebarHeader>
            <SidebarBrand
              mark={
                <span
                  aria-hidden
                  className="flex size-full items-center justify-center rounded-md bg-brand-action text-sm font-semibold text-on-brand-action"
                >
                  T
                </span>
              }
            >
              Training centre
            </SidebarBrand>
          </SidebarHeader>

          <SidebarNav
            current={current}
            expanded={expanded}
            onExpandedChange={setExpanded}
            aria-label="Main"
          >
            <SidebarContent>
              <SidebarGroup>
                <SidebarMenu>
                  <Item value="home" label="Home" icon={HomeIcon} onOpen={setCurrent} />
                  <Item
                    value="tests"
                    label="Tests"
                    icon={ClipboardCheckIcon}
                    badge={badge ? 4 : undefined}
                    onOpen={setCurrent}
                  />
                  {subItems ? (
                    <SidebarMenuItem>
                      <SidebarMenuSub value="library" data-current={inLibrary ? '' : undefined}>
                        <SidebarMenuButton value="library" onClick={() => setCurrent('library')}>
                          <BookOpenIcon aria-hidden />
                          <SidebarMenuLabel>Knowledge base</SidebarMenuLabel>
                        </SidebarMenuButton>
                        <SidebarMenuSubPanel aria-label="Knowledge base">
                          <SidebarMenuSubItem show="flyout">
                            <SidebarMenuSubButton
                              value="library"
                              onClick={() => setCurrent('library')}
                            >
                              <LayersIcon aria-hidden />
                              <span>All materials</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                          {library.map((item) => (
                            <SidebarMenuSubItem key={item.value}>
                              <SidebarMenuSubButton
                                value={item.value}
                                onClick={() => setCurrent(item.value)}
                              >
                                <item.icon aria-hidden />
                                <span>{item.label}</span>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSubPanel>
                      </SidebarMenuSub>
                    </SidebarMenuItem>
                  ) : (
                    <Item
                      value="library"
                      label="Knowledge base"
                      icon={BookOpenIcon}
                      onOpen={setCurrent}
                    />
                  )}
                </SidebarMenu>
              </SidebarGroup>

              {team && (
                <SidebarGroup>
                  <SidebarGroupLabel>Team</SidebarGroupLabel>
                  <SidebarMenu aria-label="Team">
                    <Item value="people" label="People" icon={UsersRoundIcon} onOpen={setCurrent} />
                  </SidebarMenu>
                </SidebarGroup>
              )}
            </SidebarContent>

            {footer && (
              <SidebarFooter>
                <SidebarMenu>
                  <Item value="settings" label="Settings" icon={SettingsIcon} onOpen={setCurrent} />
                </SidebarMenu>
              </SidebarFooter>
            )}
          </SidebarNav>
        </Sidebar>

        <div
          className={cn(
            'my-2 flex min-w-0 flex-1 flex-col gap-4 rounded-md bg-surface p-4',
            side === 'end' ? 'ms-2 max-md:me-2' : 'me-2 max-md:ms-2',
            variant === 'flush' && (side === 'end' ? 'me-2' : 'ms-2'),
          )}
        >
          <div className="flex items-center gap-3">
            <SidebarTrigger label="Toggle the menu" />
            <span className="text-md font-medium">{labels[current] ?? current}</span>
          </div>
          <PageState current={current} />
        </div>
      </div>
    </SidebarProvider>
  );
}
