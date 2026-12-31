import { sidebarVariants } from '@jobber-space/components/sidebar';

import { variants } from '#/variants';

import { attributes, boolean, given, look, options } from '../controls';
import type { ControlValues } from '../controls';
import { SidebarDemo } from '../demos/sidebar-demo';
import { SidebarPagesDemo } from '../demos/sidebar-pages-demo';
import { defineStory } from '../story';

const controls = {
  variant: look(variants.sidebar.variant),
  side: options(sidebarVariants.side, 'start'),
  collapsible: options(sidebarVariants.collapsible, 'icon'),
  insetVariant: look(variants['sidebar-inset'].variant),
  indicator: boolean(false),
  subItems: boolean(true),
  badge: boolean(true),
  team: boolean(true),
  footer: boolean(true),
};

/** The menu in two parts: its own parts between the same header and footer. */
function pagesCode(values: ControlValues<typeof controls>) {
  const badge = values.badge ? '<SidebarMenuBadge>4</SidebarMenuBadge>' : '';

  const team = values.team
    ? `\n      <SidebarSection value="team" label="Team" icon={<UsersRoundIcon aria-hidden />} render={<Link href="/people" />}>\n        <SidebarPage value="people" render={<Link href="/people" />}>People</SidebarPage>\n      </SidebarSection>`
    : '';

  const footer = values.footer ? '\n    <SidebarFooter>…</SidebarFooter>' : '';

  return `<SidebarProvider${attributes(controls, values, ['side', 'collapsible'])}>\n  <Sidebar aria-label="Main" drawerLabel="Menu"${attributes(controls, values, ['variant'])}>\n    <SidebarHeader>…</SidebarHeader>\n    <SidebarSections current={current}>\n      <SidebarSection value="home" label="Home" icon={<HomeIcon aria-hidden />} render={<Link href="/" />} />\n      <SidebarSection value="tests" label="Tests" icon={<ClipboardCheckIcon aria-hidden />} render={<Link href="/tests" />}>\n        <SidebarPage value="tests" render={<Link href="/tests" />}>All tests</SidebarPage>\n        <SidebarPage value="review" render={<Link href="/tests/review" />}>To review${badge}</SidebarPage>\n      </SidebarSection>${team}\n    </SidebarSections>${footer}\n  </Sidebar>\n  <SidebarInset${attributes(controls, values, ['insetVariant'], { insetVariant: 'variant' })}>\n    <SidebarTrigger label="Open the menu" />\n    …\n  </SidebarInset>\n</SidebarProvider>`;
}

export const sidebarStory = defineStory({
  slug: 'sidebar',
  name: 'Sidebar',
  category: 'navigation',
  about:
    'An app’s menu at the side: folds to its icons (the trigger, ⌘B), sub-items fly out of the strip; or a rail of icons with a column of pages; a drawer on a phone',
  module: '@jobber-space/components/sidebar',
  imports:
    'Sidebar, SidebarBrand, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarIndicator, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuLabel, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarMenuSubPanel, SidebarNav, SidebarPage, SidebarProvider, SidebarSection, SidebarSections, SidebarSectionsSkeleton, SidebarTrigger',
  controls,
  render: ({
    variant,
    side,
    collapsible,
    insetVariant,
    indicator,
    subItems,
    badge,
    team,
    footer,
  }) =>
    collapsible === 'pages' ? (
      <SidebarPagesDemo
        variant={given(variant)}
        side={side}
        inset={given(insetVariant)}
        badge={badge}
        team={team}
        footer={footer}
      />
    ) : (
      <SidebarDemo
        variant={given(variant)}
        side={side}
        collapsible={collapsible}
        inset={given(insetVariant)}
        indicator={indicator}
        subItems={subItems}
        badge={badge}
        team={team}
        footer={footer}
      />
    ),
  code: (values) => {
    if (values.collapsible === 'pages') {
      return pagesCode(values);
    }

    const library = values.subItems
      ? `            <SidebarMenuItem>\n              <SidebarMenuSub value="library">\n                <SidebarMenuButton value="library">…Knowledge base</SidebarMenuButton>\n                <SidebarMenuSubPanel aria-label="Knowledge base">\n                  <SidebarMenuSubItem>\n                    <SidebarMenuSubButton value="library-topics">…</SidebarMenuSubButton>\n                  </SidebarMenuSubItem>\n                </SidebarMenuSubPanel>\n              </SidebarMenuSub>\n            </SidebarMenuItem>`
      : `            <SidebarMenuItem>\n              <SidebarMenuButton value="library">…</SidebarMenuButton>\n            </SidebarMenuItem>`;

    const indicator = values.indicator ? '\n        <SidebarIndicator />' : '';

    const team = values.team
      ? `\n        <SidebarGroup>\n          <SidebarGroupLabel>Team</SidebarGroupLabel>\n          <SidebarMenu aria-label="Team">…</SidebarMenu>\n        </SidebarGroup>`
      : '';

    const footer = values.footer
      ? `\n      <SidebarFooter>${indicator}\n        <SidebarMenu>…Settings</SidebarMenu>\n      </SidebarFooter>`
      : '';

    return `<SidebarProvider${attributes(controls, values, ['side', 'collapsible'])}>\n  <Sidebar aria-label="Main" drawerLabel="Main"${attributes(controls, values, ['variant'])}>\n    <SidebarHeader>\n      <SidebarBrand mark={<Logo />}>Training centre</SidebarBrand>\n    </SidebarHeader>\n    <SidebarNav current={current} expanded={expanded} onExpandedChange={setExpanded} aria-label="Main">\n      <SidebarContent>${indicator}\n        <SidebarGroup>\n          <SidebarMenu>\n            <SidebarMenuItem>\n              <SidebarMenuButton value="tests" tooltip="Tests" render={<Link href="/tests" />}>\n                <ClipboardCheckIcon aria-hidden />\n                <SidebarMenuLabel>Tests</SidebarMenuLabel>${values.badge ? '\n                <SidebarMenuBadge>4</SidebarMenuBadge>' : ''}\n              </SidebarMenuButton>\n            </SidebarMenuItem>\n${library}\n          </SidebarMenu>\n        </SidebarGroup>${team}\n      </SidebarContent>${footer}\n    </SidebarNav>\n  </Sidebar>\n  <SidebarInset${attributes(controls, values, ['insetVariant'], { insetVariant: 'variant' })}>\n    <SidebarTrigger label="Toggle the menu" />\n    …\n  </SidebarInset>\n</SidebarProvider>`;
  },
});
