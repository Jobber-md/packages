'use client';

import { renderElement, usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps, PrimitiveHandle } from '@ui-sdk/react/primitive';
import { useShortcutHint } from '@ui-sdk/react/shortcuts';
import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import type { ComponentProps, MouseEvent as ReactMouseEvent, ReactNode } from 'react';

import {
  createTooltipController,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/tooltip/tooltip.js';
import type { TooltipController } from '#/components/tooltip/tooltip.js';
import { withSlot } from '#/sdk/with-slot.js';

import { createCurrentPage } from './sidebar-current.js';
import type { CurrentPage } from './sidebar-current.js';
import {
  closeDrawer,
  LabelContext,
  LabelledByContext,
  RegionContext,
  ShortcutTooltip,
  SidebarNavItem,
  useSidebarContext,
  useSteady,
} from './sidebar-shared.js';
import type { SidebarHandle } from './sidebar-shared.js';
import { pagesOf, sectionOf, sidebarNav } from './sidebar.primitive.js';
import type { SidebarPlace } from './sidebar.primitive.js';

/*
 * The two-part menu (`collapsible="pages"`): a rail of the sections' icons, and beside it the open
 * section's pages. The sections and their pages are written once, and each part draws itself by where
 * it is (`RegionContext`): Sidebar draws its children in the rail and again in the columns, or once in
 * the phone's drawer.
 *
 * Which section is open, and whether it has a column, is the pages' to say: they may be server
 * components that come later, so nothing reads them as data. A page is drawn in its section in the
 * rail too, as nothing (`probe`): it tells the sidebar of itself, and the current one leaves a mark
 * there. The stylesheet goes by that mark and by the pages in the columns, so the server's HTML is
 * right before any script.
 */

/** The current page, in a store: the same object for SidebarSections' life. */
const CurrentContext = createContext<CurrentPage | null>(null);

/** What the sections read of the tree they are in, the rail's or the drawer's: the same objects too. */
interface TreeContextValue {
  nav: PrimitiveHandle<typeof sidebarNav>;
  /** The rail's one tooltip. */
  tip: TooltipController<ReactNode>;
}

const TreeContext = createContext<TreeContextValue | null>(null);

/** What the button that hides a column says. */
const HideLabelContext = createContext('');

/** The section a page is in, by its `value`. */
const SectionContext = createContext<string | null>(null);

function useInside<Value>(value: Value | null, part: string, root: string) {
  if (value === null) {
    throw new Error(`${part} must be used inside <${root}>`);
  }

  return value;
}

function useCurrentPage(part: string) {
  const current = useInside(use(CurrentContext), part, 'SidebarSections');

  return useSyncExternalStore(current.subscribe, current.get, current.get);
}

const NO_PLACES: readonly SidebarPlace[] = [];

/** The pages that are in the page, by their sections: none until they have mounted. */
function usePlaces(handle: SidebarHandle) {
  return useSyncExternalStore(
    handle.instance.subscribe,
    () => handle.instance.get().places,
    () => NO_PLACES,
  );
}

// ---------------------------------------------------------------- sections

export interface SidebarSectionsProps extends Omit<
  ComponentProps<'nav'>,
  'aria-label' | 'aria-labelledby'
> {
  /** The current page, by its SidebarPage's `value`, or its SidebarSection's where that is the page. */
  current?: string | null | undefined;
  /** The button in a column's header that hides it: "Hide pages" by default. */
  hideLabel?: string | undefined;
  /** The button in the rail that brings the column back: "Show pages" by default. */
  showLabel?: string | undefined;
}

/**
 * The menu in two parts: a rail with an icon for each section, which always shows, and beside it a
 * column with the open section's pages, which hides whole. In a SidebarProvider with
 * `collapsible="pages"`, between the Sidebar's header and footer, which hold the app's own buttons
 * (a search, the reader's menu) over and under the sections in the rail:
 *
 * ```tsx
 * <SidebarProvider collapsible="pages">
 *   <Sidebar aria-label="Main" drawerLabel="Menu">
 *     <SidebarHeader>…</SidebarHeader>
 *     <SidebarSections current="roles">
 *       <SidebarSection value="home" label="Home" icon={<HomeIcon />} render={<Link href="/" />} />
 *       <SidebarSection value="team" label="Team" icon={<UsersIcon />} render={<Link href="/people" />}>
 *         <SidebarPage value="people" render={<Link href="/people" />}>People</SidebarPage>
 *         <SidebarPage value="roles" render={<Link href="/roles" />}>Roles</SidebarPage>
 *       </SidebarSection>
 *     </SidebarSections>
 *     <SidebarFooter>…</SidebarFooter>
 *   </Sidebar>
 *   <SidebarInset>…</SidebarInset>
 * </SidebarProvider>
 * ```
 *
 * The column is the section's that `current` is in, and there is none while that section has no pages
 * or one. The button in its header hides it and the one in the rail brings it back, as Cmd/Ctrl+B
 * does, and the choice is kept (`data-sidebar` on <html>); nothing chosen, it is hidden below 64rem.
 * On a phone the menu is one drawer, whose sections open and close.
 *
 * Sections and pages may be server components, and may come later, in a Suspense boundary whose
 * fallback is a SidebarSectionsSkeleton. The rail and the column are two navigations, one Tab stop
 * each, with the arrow keys inside: the rail has the Sidebar's `aria-label`, a column its section's.
 */
export function SidebarSections({
  current = null,
  hideLabel = 'Hide pages',
  children,
  ...props
}: SidebarSectionsProps) {
  const region = use(RegionContext);
  const [page] = useState(() => createCurrentPage(current));

  useLayoutEffect(() => page.set(current), [page, current]);

  if (region === null) {
    throw new Error(
      'SidebarSections must be used inside <Sidebar>, in a <SidebarProvider collapsible="pages">',
    );
  }

  return (
    <CurrentContext value={page}>
      {region === 'pages' ? (
        <HideLabelContext value={hideLabel}>{children}</HideLabelContext>
      ) : (
        <SectionTree current={current} drawer={region === 'drawer'} {...props}>
          {children}
        </SectionTree>
      )}
    </CurrentContext>
  );
}

/* The sections' tree, in the rail or in the phone's drawer. */
function SectionTree({
  current,
  drawer,
  showLabel = 'Show pages',
  children,
  ...props
}: Omit<SidebarSectionsProps, 'current' | 'hideLabel'> & {
  current: string | null;
  drawer: boolean;
}) {
  const { handle, side } = useSidebarContext();
  const places = usePlaces(handle);
  const section = sectionOf(places, current);
  // A section's one page is shown nowhere else: its item is the page's, the current one with it.
  const alone = pagesOf(places, section) === 1;

  const nav = useSteady(
    usePrimitive(sidebarNav, {
      current: alone ? section : current,
      section: alone ? null : section,
      fixed: true,
    }),
  );

  const [tip] = useState(() => createTooltipController<ReactNode>());
  const tree = useMemo(() => ({ nav, tip }), [nav, tip]);
  const name = { 'aria-label': use(LabelContext), 'aria-labelledby': use(LabelledByContext) };

  useLayoutEffect(() => {
    handle.api.visit(current);
  }, [handle, current]);

  // The reader's section is open in the drawer, on its first opening and after each page.
  useLayoutEffect(() => {
    if (drawer && section !== null) {
      nav.api.reveal(section);
    }
  }, [nav, drawer, section]);

  const list = usePart(
    nav,
    'root',
    {},
    {
      ...name,
      children: <TreeContext value={tree}>{children}</TreeContext>,
      render: withSlot('sidebar-sections-list', 'ul', undefined),
    },
    'ul',
  );

  if (drawer) {
    // The drawer's <nav> is the Sidebar's own, around the header and the footer too.
    return renderElement('div', { 'data-slot': 'sidebar-sections', ...props, children: list });
  }

  return (
    <>
      <nav data-slot="sidebar-sections" {...name} {...props}>
        {list}
      </nav>
      {/* At the rail's end, over the footer: the sections stay where they are as it comes and goes. */}
      <ShowPages label={showLabel} />
      {/* Outside the tree, whose children are its items alone. */}
      <Tooltip controller={tip}>
        <TooltipContent<ReactNode>
          side={side === 'end' ? 'inline-start' : 'inline-end'}
          sideOffset={10}
        >
          {({ payload }) => payload}
        </TooltipContent>
      </Tooltip>
    </>
  );
}

/* The rail's button that brings the column back: drawn only while there is one and it is hidden. */
function ShowPages({ label }: { label: string }) {
  const { shortcut } = useSidebarContext();
  const hint = useShortcutHint(shortcut);

  return (
    <ShortcutTooltip
      label={label}
      shortcut={shortcut}
      button={
        <PagesButton part="pages-show" aria-label={label} aria-keyshortcuts={hint.ariaKeyshortcuts}>
          <span data-slot="sidebar-pages-show-icon" aria-hidden />
        </PagesButton>
      }
    />
  );
}

/* The column's button that hides it, in its header. */
function HidePages({ section }: { section: string }) {
  const { shortcut } = useSidebarContext();
  const label = use(HideLabelContext);
  const hint = useShortcutHint(shortcut);

  return (
    <ShortcutTooltip
      label={label}
      shortcut={shortcut}
      button={
        <PagesButton
          part="pages-hide"
          section={section}
          aria-label={label}
          aria-keyshortcuts={hint.ariaKeyshortcuts}
        >
          <span data-slot="sidebar-pages-hide-icon" aria-hidden />
        </PagesButton>
      }
    />
  );
}

/* Either button, the sidebar primitive's part, which moves the focus from one to the other. */
function PagesButton({
  part,
  section,
  ...props
}: PartProps<'button'> & { part: 'pages-show' | 'pages-hide'; section?: string }) {
  const { handle } = useSidebarContext();

  return usePart(handle, part, section === undefined ? {} : { value: section }, props, 'button');
}

// ---------------------------------------------------------------- section

export interface SidebarSectionProps extends Omit<PartProps<'button'>, 'value' | 'children'> {
  /** The section's key, unique among the sections. */
  value: string;
  /** What it is called: its icon's name and tooltip, its column's title, its row in the drawer. */
  label: string;
  /** Its icon, all of it that the rail shows. */
  icon: ReactNode;
  /** The rail's tooltip, where it says more than the label ("Orders, 4 to review"). */
  tooltip?: ReactNode;
  /** Its pages, each a SidebarPage. With none, or one, the section is only its link. */
  children?: ReactNode;
}

/**
 * A section of the menu: an icon in the rail, and its pages in the column beside it. The icon is a
 * link to `render`, the section's first page mostly. On a phone a section with pages is a button that
 * opens and closes them, so a page of the section's own is one of its pages too, and a section with
 * none, or one, is its link.
 */
export function SidebarSection({ children, ...props }: SidebarSectionProps) {
  const region = use(RegionContext);

  if (region === 'pages') {
    return (
      <SectionContext value={props.value}>
        <SectionColumn value={props.value} label={props.label}>
          {children}
        </SectionColumn>
      </SectionContext>
    );
  }

  const Row = region === 'drawer' ? DrawerSection : RailSection;

  return (
    <SectionContext value={props.value}>
      <Row {...props}>{children}</Row>
    </SectionContext>
  );
}

/* The section in the rail: its icon, and its pages saying they are there. */
function RailSection({ value, label, icon, tooltip, children, ...props }: SidebarSectionProps) {
  const { tip } = useInside(use(TreeContext), 'SidebarSection', 'SidebarSections');

  return (
    <li role="none" data-slot="sidebar-section">
      <TooltipTrigger
        controller={tip}
        payload={tooltip ?? label}
        render={
          <RailItem value={value} aria-label={label} described={tooltip !== undefined} {...props}>
            {icon}
          </RailItem>
        }
      />
      <RegionContext value="probe">{children}</RegionContext>
    </li>
  );
}

/*
 * The icon. The one tooltip describes whichever icon opened it, and where it says the label alone,
 * which is the icon's name already, a screen reader would hear it twice.
 */
function RailItem({
  value,
  described,
  render,
  'aria-describedby': description,
  ...props
}: Omit<PartProps<'button'>, 'value'> & { value: string; described: boolean }) {
  return (
    <SidebarNavItem
      value={value}
      aria-describedby={described ? description : undefined}
      {...props}
      render={withSlot('sidebar-section-item', 'button', render)}
    />
  );
}

/* The section in the phone's drawer: a button that opens its pages, or its link. */
function DrawerSection({
  value,
  label,
  icon,
  tooltip: _tooltip,
  render,
  onClick,
  children,
  ...props
}: SidebarSectionProps) {
  const { handle } = useSidebarContext();
  const { nav } = useInside(use(TreeContext), 'SidebarSection', 'SidebarSections');
  const branch = pagesOf(usePlaces(handle), value) > 1;

  const press = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (branch) {
      nav.api.toggle(value, event.nativeEvent);

      return;
    }

    onClick?.(event);

    if (!event.defaultPrevented) {
      closeDrawer(handle, event);
    }
  };

  return (
    <li role="none" data-slot="sidebar-section">
      <SidebarNavItem
        value={value}
        branch={branch}
        {...props}
        onClick={press}
        render={withSlot('sidebar-section-item', 'button', branch ? undefined : render)}
      >
        {icon}
        <span data-slot="sidebar-section-label">{label}</span>
        {branch && <span data-slot="sidebar-section-indicator-icon" aria-hidden />}
      </SidebarNavItem>
      <RegionContext value="probe">{children}</RegionContext>
      {branch && (
        <SectionPanel value={value} label={label}>
          {children}
        </SectionPanel>
      )}
    </li>
  );
}

function SectionPanel({
  value,
  label,
  children,
}: {
  value: string;
  label: string;
  children: ReactNode;
}) {
  return usePart(
    sidebarNav,
    'panel',
    { value },
    {
      'aria-label': label,
      children: <RegionContext value="drawer">{children}</RegionContext>,
      render: withSlot('sidebar-section-panel', 'ul', undefined),
    },
    'ul',
  );
}

/*
 * The section's column: a navigation of its own, with a tree of its own. Every section's is in the
 * page, so the server's HTML has the right one whatever comes later, and the stylesheet draws the one
 * the current page is in.
 */
function SectionColumn({
  value,
  label,
  children,
}: {
  value: string;
  label: string;
  children: ReactNode;
}) {
  const { handle } = useSidebarContext();
  const current = useCurrentPage('SidebarSection');
  const title = useId();
  const nav = useSteady(usePrimitive(sidebarNav, { current, fixed: true }));

  const list = usePart(
    nav,
    'root',
    {},
    {
      'aria-labelledby': title,
      children,
      render: withSlot('sidebar-pages-list', 'ul', undefined),
    },
    'ul',
  );

  return usePart(
    handle,
    'pages',
    { value },
    {
      'aria-labelledby': title,
      children: (
        <>
          <div data-slot="sidebar-pages-header">
            <div id={title} data-slot="sidebar-pages-title">
              {label}
            </div>
            <HidePages section={value} />
          </div>
          {list}
        </>
      ),
      render: <nav />,
    },
    'nav',
  );
}

// ---------------------------------------------------------------- page

export interface SidebarPageProps extends Omit<PartProps<'button'>, 'value'> {
  /** The page's key, unique among the pages of every section: SidebarSections' `current` names it. */
  value: string;
}

/**
 * A page of a SidebarSection: a link, `render={<Link href="…" />}`, with its text, and an icon or a
 * SidebarMenuBadge beside it. In the column while its section is open; on a phone in the section's
 * list, where choosing it closes the drawer.
 */
export function SidebarPage({ value, onClick, ...props }: SidebarPageProps) {
  const region = use(RegionContext);
  const section = useInside(use(SectionContext), 'SidebarPage', 'SidebarSection');
  const { handle } = useSidebarContext();
  const current = useCurrentPage('SidebarPage') === value;

  if (region === 'probe') {
    return <PageProbe section={section} value={value} current={current} />;
  }

  const drawer = region === 'drawer';

  const press = (event: ReactMouseEvent<HTMLButtonElement>) => {
    onClick?.(event);

    if (drawer && !event.defaultPrevented) {
      closeDrawer(handle, event);
    }
  };

  return (
    <li role="none" data-slot="sidebar-page" data-current={current ? '' : undefined}>
      <SidebarNavItem
        // In the drawer the sections are in the same tree, where a page may be keyed as its section is.
        value={drawer ? `page:${value}` : value}
        page={value}
        parent={drawer ? section : undefined}
        {...props}
        onClick={press}
        render={withSlot('sidebar-page-item', 'button', props.render)}
      />
    </li>
  );
}

/*
 * A page where it isn't shown: it says it is there, and the current one marks its section, for the
 * look, from the server's HTML on (`aria-current` on the section's icon waits for the script).
 */
function PageProbe({
  section,
  value,
  current,
}: {
  section: string;
  value: string;
  current: boolean;
}) {
  const { handle } = useSidebarContext();

  useLayoutEffect(() => handle.api.place({ section, value }), [handle, section, value]);

  return current ? <span hidden data-slot="sidebar-section-current" /> : null;
}

// ---------------------------------------------------------------- skeleton

export interface SidebarSectionsSkeletonProps {
  /** In place of the sections' icons, or of their rows on a phone. */
  rail?: ReactNode;
  /**
   * In place of the column, which keeps its room while this is given. Leave it out where the page's
   * section has no column: only the app knows that before its sections have come.
   */
  pages?: ReactNode;
}

/**
 * What stands for the sections until they come: the fallback of a Suspense inside SidebarSections.
 *
 * ```tsx
 * <SidebarSections current="roles">
 *   <Suspense fallback={<SidebarSectionsSkeleton rail={<Icons />} pages={<Lines />} />}>
 *     <TeamSections />
 *   </Suspense>
 * </SidebarSections>
 * ```
 */
export function SidebarSectionsSkeleton({ rail, pages }: SidebarSectionsSkeletonProps) {
  const region = use(RegionContext);

  if (region === 'pages') {
    return pages === undefined ? null : (
      <div aria-hidden data-slot="sidebar-pages" data-pending="">
        {pages}
      </div>
    );
  }

  return rail === undefined ? null : (
    <li aria-hidden data-slot="sidebar-sections-skeleton">
      {rail}
    </li>
  );
}
