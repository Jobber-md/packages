'use client';

import type { PreferenceLike } from '@ui-sdk/core';
import { Preferences, usePreference } from '@ui-sdk/react/preferences';
import { mergeProps, renderElement, usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import { useShortcut, useShortcutHint } from '@ui-sdk/react/shortcuts';
import {
  createContext,
  lazy,
  Suspense,
  use,
  useId,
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
import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';
import type { Look } from '#/variants/variant-of.js';

import {
  closeDrawer,
  LabelContext,
  LabelledByContext,
  RegionContext,
  ShortcutTooltip,
  SidebarContext,
  SidebarNavItem,
  useSidebarContext,
  useSteady,
} from './sidebar-shared.js';
import type { SidebarHandle } from './sidebar-shared.js';
import type { SidebarCollapsible, SidebarSide } from './sidebar-variants.js';
import {
  MOBILE_QUERY,
  sidebarCollapsed,
  sidebarPreference,
  TABLET_QUERY,
} from './sidebar.preference.js';
import { sidebar, sidebarNav } from './sidebar.primitive.js';
import type { SidebarController, SidebarNavOptions, SidebarOptions } from './sidebar.primitive.js';

/*
 * The phone's drawer, in a chunk of its own. On a computer the sidebar is a <nav> and never
 * renders it, yet the sheet (the drawer with its gestures and springs, 46 KB of script) came
 * with every page, where often nothing else uses it: about 15 KB gzip less
 * there. A phone asks for it right after hydration,
 * when Sidebar first renders it, while the drawer is still closed.
 */
const SidebarDrawer = lazy(() =>
  import('./sidebar-drawer.js').then((module) => ({ default: module.SidebarDrawer })),
);

/*
 * The window's width, as the sidebar takes it: the phone's drawer below `md`, and below `lg`
 * the tablet, where the sidebar left as it is (`auto`) is the icon strip. One store for both
 * queries; on the server a computer's, as the static shell is.
 */
interface Width {
  mobile: boolean;
  tablet: boolean;
}

const DESKTOP: Width = { mobile: false, tablet: false };

// The last snapshot: useSyncExternalStore needs the same object while nothing changed.
let lastWidth: Width = DESKTOP;

function readWidth(): Width {
  const mobile = window.matchMedia(MOBILE_QUERY).matches;
  const tablet = window.matchMedia(TABLET_QUERY).matches;

  if (mobile !== lastWidth.mobile || tablet !== lastWidth.tablet) {
    lastWidth = { mobile, tablet };
  }

  return lastWidth;
}

function subscribeToWidth(onChange: () => void) {
  const queries = [window.matchMedia(MOBILE_QUERY), window.matchMedia(TABLET_QUERY)];

  for (const query of queries) {
    query.addEventListener('change', onChange);
  }

  return () => {
    for (const query of queries) {
      query.removeEventListener('change', onChange);
    }
  };
}

function useWidth() {
  return useSyncExternalStore(subscribeToWidth, readWidth, () => DESKTOP);
}

/*
 * The sidebar's state lives on <html> (`data-sidebar`), where SidebarProvider's <Preferences>
 * puts it before the first paint, and the `sidebar-collapsed:` variant reads it, with the
 * width: the server renders the same shell for everyone and reads nothing. Components read it
 * from the preference, each for itself: a context whose value changed after hydration would
 * throw away every boundary still streaming below it.
 */
function useCollapsed(screen: Width) {
  const { collapsible } = useSidebarContext();

  return sidebarCollapsed(usePreference(sidebarPreference).value, {
    ...screen,
    fixed: collapsible === 'none',
  });
}

/*
 * The phone's drawer open or closed is the sidebar primitive's (sidebar.primitive.ts), read by what
 * shows it (the drawer) from its store. In the provider's value it would render every reader
 * again, each menu item among them, and a value that changed while boundaries still stream
 * would throw them away.
 */
/** The phone's drawer is open. Closed on the server. */
function useDrawerOpen(handle: SidebarHandle) {
  return useSyncExternalStore(handle.instance.subscribe, handle.api.isDrawerOpen, () => false);
}

/**
 * For the apps: whether it's a phone (the drawer), and whether the icon strip shows (chosen,
 * or a tablet's own), or, with `collapsible="pages"`, whether a column of pages would be hidden. Re-renders on either. What changes them is the kit's: SidebarTrigger
 * and the provider's shortcut.
 */
export function useSidebar(): { isMobile: boolean; collapsed: boolean } {
  useSidebarContext();

  const screen = useWidth();
  const collapsed = useCollapsed(screen);

  return { isMobile: screen.mobile, collapsed };
}

// ---------------------------------------------------------------- provider

// One list for every render: <Preferences> applies the attributes again whenever the list's
// identity changes.
const PREFERENCES: readonly PreferenceLike[] = [sidebarPreference];

export interface SidebarProviderProps extends Pick<SidebarOptions, 'onDrawerOpenChange'> {
  children: ReactNode;
  /** The keys that toggle the sidebar, as `useShortcut` takes them; Cmd+B / Ctrl+B by default. */
  toggleShortcut?: string;
  /** What they do, in the page's language, for a list of the shortcuts (`shortcuts.list()`). */
  toggleDescription?: string;
  /**
   * Folds the sidebar or opens the phone's drawer from code (`createSidebarController`):
   * `toggle`, `setCollapsed`, `setDrawerOpen`, as an agent does through ui-sdk's bridge.
   */
  controller?: SidebarController | undefined;
  /**
   * The edge of the page the sidebar stands at, the writing's `start` (the default: the left
   * in English, the right in Arabic) or `end`; the phone's drawer comes from it.
   */
  side?: SidebarSide | undefined;
  /**
   * `icon` (the default): it folds to its icons from a tablet up, by the trigger, the keys or
   * the width (`auto` below 64rem). `none`: it always shows its labels, and the trigger is
   * the phone's alone. `pages`: a rail of icons that always shows, and a column of the open
   * section's pages, which hides whole (SidebarSections).
   */
  collapsible?: SidebarCollapsible | undefined;
}

export function SidebarProvider({
  children,
  toggleShortcut = 'mod+b',
  toggleDescription,
  onDrawerOpenChange,
  controller,
  side = 'start',
  collapsible = 'icon',
}: SidebarProviderProps) {
  const screen = useWidth();
  const handle = useSteady(
    usePrimitive(sidebar, {
      mobile: screen.mobile,
      tablet: screen.tablet,
      fixed: collapsible === 'none',
      pages: collapsible === 'pages',
      onDrawerOpenChange,
      controller,
    }),
  );

  // A page shortcut: paused while a modal is open (the command menu, the phone's drawer).
  // Collapses/expands the sidebar from a tablet up, opens/closes the drawer on a phone.
  useShortcut(
    toggleShortcut,
    () => handle.api.toggle({ reason: 'keyboard' }),
    toggleDescription ? { description: toggleDescription } : {},
  );

  const value = useMemo(
    () => ({ handle, shortcut: toggleShortcut, side, collapsible }),
    [handle, toggleShortcut, side, collapsible],
  );

  return (
    <SidebarContext value={value}>
      {/*
        The sidebar open or closed on <html>, here and not in the root layout, so a page without
        the sidebar (sign-in, a client's report) loads none of it. A sibling before the shell, not
        around it: on the server its script comes before the sidebar's markup and sets the saved
        value first; when the shell mounts in the browser (after sign-in, another locale, which
        clears <html>), <Preferences> sets it in a layout effect, before the paint.
      */}
      <Preferences preferences={PREFERENCES} />
      {children}
    </SidebarContext>
  );
}

// ---------------------------------------------------------------- trigger

export interface SidebarTriggerProps extends Omit<PartProps<'button'>, 'aria-label'> {
  /** What it does ("Toggle the menu"), in the page's language: its name and its tooltip. */
  label: string;
}

/**
 * Collapses the sidebar (from a tablet up) or opens the drawer (a phone), from the page's
 * header: an icon button named by `label`, with a tooltip of the label and the provider's key
 * (⌘B, Ctrl+B), which `aria-keyshortcuts` gives screen readers by the platform. A caller's
 * `onClick` that prevents the default keeps the sidebar as it is. Its slot is `sidebar-trigger`, and
 * its look is the app's CSS, the icon too, on an empty `sidebar-trigger-icon`; children replace
 * that.
 */
export function SidebarTrigger({ label, onClick, children, ...props }: SidebarTriggerProps) {
  const { handle, shortcut, side, collapsible } = useSidebarContext();
  const hint = useShortcutHint(shortcut);

  return (
    <ShortcutTooltip
      label={label}
      shortcut={shortcut}
      button={
        <SidebarTriggerButton
          handle={handle}
          aria-label={label}
          aria-keyshortcuts={hint.ariaKeyshortcuts}
          // A sidebar that doesn't fold, or has buttons of its own for its pages, has the phone's
          // drawer alone to open: the app's CSS may hide the trigger from the tablet up by this.
          data-collapsible={collapsible}
          // Where the panel its icon draws stands.
          data-side={side}
          onClick={(event) => {
            onClick?.(event);

            if (!event.defaultPrevented) {
              handle.api.toggle({ reason: 'trigger-press', event: event.nativeEvent });
            }
          }}
          {...props}
        >
          {children ?? <span data-slot="sidebar-trigger-icon" aria-hidden />}
        </SidebarTriggerButton>
      }
    />
  );
}

/* The trigger's button, the primitive's part: its `aria-expanded` follows the drawer or the labels. */
function SidebarTriggerButton({
  handle,
  ...props
}: PartProps<'button'> & { handle: SidebarHandle }) {
  return usePart(handle, 'trigger', {}, { type: 'button', ...props }, 'button');
}

// ---------------------------------------------------------------- sidebar

export interface SidebarProps extends ComponentProps<'nav'>, Look<'sidebar'> {
  /** The phone's drawer's name for a screen reader: "Navigation" by default. */
  drawerLabel?: string;
}

/**
 * The navigation. On mobile it renders into the drawer, always with labels.
 *
 * The sidebar: a panel of navigation beside the page; an item may have one
 * level of sub-items (SidebarMenuSub). The page beside it is a SidebarInset, in the same row
 * and inside the same SidebarProvider, which its header's SidebarTrigger needs too.
 *
 * ```
 * ┌ Sidebar ──┐
 * │ header    │   <SidebarProvider>
 * │ groups    │     <Sidebar>…</Sidebar>
 * │  items    │     <SidebarInset>…the page, with <SidebarTrigger /> in its header</SidebarInset>
 * │ footer    │   </SidebarProvider>
 * └───────────┘
 * ```
 *
 * The trigger (and Cmd/Ctrl+B) collapses the sidebar to its icons: only the
 * width changes, the edge clips the text as it fades, the labels become tooltips;
 * the state is a preference kept in localStorage (sidebarPreference), which SidebarProvider
 * puts on <html> before the first paint, so a reload keeps it without the server reading it.
 * Left as it is, it is the icon strip on a tablet (below `lg`) and open above.
 * Below `md` the sidebar is a drawer from its side (sidebar-drawer.tsx, loaded on a phone only).
 * The menu (groups, items, footer) is a navigation tree: sidebarNav (sidebar.primitive.ts), its
 * parts at the end of this file.
 *
 * Its look is the app's CSS, by the parts' `data-slot`, and `data-variant` and `data-side` on the
 * <nav>; folded to its icons, it is told by `data-sidebar` on <html>. The header's brand is
 * SidebarBrand; what else an app puts there (tabs of its own) it builds itself, as shadcn's sidebar
 * leaves it.
 *
 * With `collapsible="pages"` on the provider it is a menu in two parts, a rail of icons and a column
 * of pages (SidebarSections). It draws its children twice then, in the rail and in the columns, so
 * they are the kit's parts alone, SidebarHeader, SidebarSections and SidebarFooter: an element of the
 * app's own beside them would show twice. What stands inside the header and the footer is drawn once.
 */
export function Sidebar({ children, drawerLabel = 'Navigation', ...props }: SidebarProps) {
  const { handle, side, collapsible } = useSidebarContext();
  const { mobile } = useWidth();
  const mobileOpen = useDrawerOpen(handle);
  const pages = collapsible === 'pages';

  if (mobile) {
    // Nothing while its chunk comes: the drawer is closed then, and a press on the trigger in
    // that moment opens it once the chunk is there.
    return (
      <Suspense>
        <SidebarDrawer
          open={mobileOpen}
          onOpenChange={(open) => handle.api.setDrawerOpen(open, { reason: 'dismiss' })}
          aria-label={drawerLabel}
          side={side}
        >
          {/* The variant is how it stands beside the page, which the drawer covers. */}
          <SidebarNavElement
            handle={handle}
            data-side={side}
            {...withLook('sidebar', { ...props, variant: undefined })}
          >
            {pages ? (
              <LabelContext value={props['aria-label']}>
                <LabelledByContext value={props['aria-labelledby']}>
                  <RegionContext value="drawer">{children}</RegionContext>
                </LabelledByContext>
              </LabelContext>
            ) : (
              children
            )}
          </SidebarNavElement>
        </SidebarDrawer>
      </Suspense>
    );
  }

  if (pages) {
    return (
      <SidebarPanels
        handle={handle}
        data-side={side}
        data-collapsible={collapsible}
        {...withLook('sidebar', props)}
      >
        {children}
      </SidebarPanels>
    );
  }

  return (
    <SidebarNavElement
      handle={handle}
      data-side={side}
      data-collapsible={collapsible}
      {...withLook('sidebar', props)}
    >
      {children}
    </SidebarNavElement>
  );
}

// ---------------------------------------------------------------- inset

export interface SidebarInsetProps extends ComponentProps<'main'>, Look<'sidebar-inset'> {}

/**
 * The page beside the sidebar, its `<main>`: it takes the room the sidebar leaves in the
 * shell's row and follows it as it folds to its icons, scrolls itself while the sidebar stays,
 * and comes first in the row beside a sidebar at the end. The row is the app's, as tall as
 * the window; the sidebar and the inset are its children.
 *
 * ```tsx
 * <SidebarProvider>
 *   <div className="flex h-dvh bg-surface-page">
 *     <Sidebar aria-label="Main">…</Sidebar>
 *     <SidebarInset variant="inset">
 *       <header>
 *         <SidebarTrigger label="Toggle the menu" />
 *       </header>
 *       …
 *     </SidebarInset>
 *   </div>
 * </SidebarProvider>
 * ```
 *
 * `data-side` and `data-variant` on it say where the sidebar stands and how the page looks,
 * for what an app's own page reads.
 */
export function SidebarInset(props: SidebarInsetProps) {
  const { side } = useSidebarContext();

  return <main data-slot="sidebar-inset" data-side={side} {...withLook('sidebar-inset', props)} />;
}

/* The <nav>, the primitive's root (`data-slot="sidebar"`): beside the page or in the drawer. */
function SidebarNavElement({
  handle,
  ...props
}: ComponentProps<'nav'> & { handle: SidebarHandle }) {
  return usePart(handle, 'root', {}, { render: <nav {...props} /> }, 'nav');
}

/*
 * The sidebar in two parts: the rail and the columns of pages beside it, each a navigation, so the
 * element around them is none, and its name is the rail's.
 */
function SidebarPanels({
  handle,
  children,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ...props
}: ComponentProps<'nav'> & { handle: SidebarHandle }) {
  return usePart(
    handle,
    'root',
    {},
    {
      ...defined(props),
      children: (
        <LabelContext value={label}>
          <LabelledByContext value={labelledBy}>
            <div data-slot="sidebar-rail">
              <RegionContext value="rail">{children}</RegionContext>
            </div>
            <RegionContext value="pages">{children}</RegionContext>
          </LabelledByContext>
        </LabelContext>
      ),
      render: <div />,
    },
    'nav',
  );
}

/** The sidebar's top, over its menu; in a two-part one the rail's, for the app's own buttons. */
export function SidebarHeader(props: ComponentProps<'div'>) {
  // A two-part menu draws the Sidebar's children again for its columns.
  if (use(RegionContext) === 'pages') {
    return null;
  }

  return <div data-slot="sidebar-header" {...props} />;
}

export interface SidebarBrandProps extends Omit<PartProps<'div'>, 'children'> {
  /** The sign, a square as tall as a row (the brand's own fills it): the company's logo. */
  mark: ReactNode;
  /** The name, beside the mark: a string, or lines of their own (each truncates). */
  children?: ReactNode;
}

/**
 * The brand at the top of the sidebar's header: a mark and a name. In the icon strip the
 * mark slides under the items' icons and fills the strip's square, and the name fades while
 * the edge clips it, keeping the open sidebar's width. A `div`; `render={<Link href="…" />}`
 * makes it a link (framed by the app, as web's company is), a tooltip's trigger its `render`
 * around it. Also in a server skeleton, with skeletons for the mark and the name.
 */
export function SidebarBrand({ mark, children, render, ...props }: SidebarBrandProps) {
  return renderElement(
    'div',
    // Its slot last: as the `render` of a menu's trigger it keeps its own slot and look.
    mergeProps(props, {
      'data-slot': 'sidebar-brand',
      children: (
        <>
          <span data-slot="sidebar-brand-mark">{mark}</span>
          <span data-slot="sidebar-brand-name">
            <span data-slot="sidebar-brand-text">
              {typeof children === 'string' ? <span>{children}</span> : children}
            </span>
          </span>
        </>
      ),
    }),
    render,
  );
}

export function SidebarContent(props: ComponentProps<'div'>) {
  return <div data-slot="sidebar-content" {...props} />;
}

/** The menu's bottom, inside SidebarNav; in a two-part one the rail's, beside SidebarSections. */
export function SidebarFooter(props: ComponentProps<'div'>) {
  if (use(RegionContext) === 'pages') {
    return null;
  }

  return <div data-slot="sidebar-footer" {...props} />;
}

export function SidebarGroup(props: ComponentProps<'div'>) {
  return <div data-slot="sidebar-group" {...props} />;
}

/**
 * A section's caption. Fades out in the icon strip, keeping its height. Seen, not read: the
 * section's SidebarMenu takes the same text as its `aria-label`, which names its group in
 * the menu's tree.
 */
export function SidebarGroupLabel(props: ComponentProps<'div'>) {
  return <div aria-hidden data-slot="sidebar-group-label" {...props} />;
}

// ---------------------------------------------------------------- menu

/** The parent the parts of an SidebarMenuSub belong to: its `value`. */
const SubContext = createContext<string | null>(null);

/** Where a sub-item is: the list under its parent, or the strip's flyout. */
const PlaceContext = createContext<'panel' | 'flyout'>('panel');

/** SidebarNav's one tooltip for the icon strip, which the items open. */
const TipContext = createContext<TooltipController<ReactNode> | null>(null);

function useSub(part: string) {
  const sub = use(SubContext);

  if (sub === null) {
    throw new Error(`${part} must be used inside <SidebarMenuSub>`);
  }

  return sub;
}

export interface SidebarNavProps
  extends Omit<SidebarNavOptions, 'drawer' | 'tablet'>, Omit<PartProps<'div'>, 'defaultValue'> {}

/**
 * The tree: around the sidebar's content and footer, so the whole menu is one Tab stop.
 * Give it an `aria-label`. `current` is the current page's item (its `value`); `expanded`
 * the parents whose sub-items are open, with `onExpandedChange` (or `defaultExpanded`).
 * In the phone's drawer every parent is open.
 *
 * The sidebar's menu: one navigation tree (sidebarNav in sidebar.primitive.ts has its keys) around the
 * sidebar's content and footer, its sections and their items.
 *
 * ```tsx
 * <SidebarNav current={active} aria-label="Menu">
 *   <SidebarContent>
 *     <SidebarGroup>
 *       <SidebarGroupLabel>Team</SidebarGroupLabel>
 *       <SidebarMenu aria-label="Team">
 *         <SidebarMenuItem>
 *           <SidebarMenuButton value="people" tooltip="People" render={<Link href="…" />}>…</SidebarMenuButton>
 *         </SidebarMenuItem>
 *       </SidebarMenu>
 *     </SidebarGroup>
 *   </SidebarContent>
 *   <SidebarFooter>…</SidebarFooter>
 * </SidebarNav>
 * ```
 *
 * One tree, not one per section: the menu is one Tab stop, on the current page, and the
 * arrows go on from one section into the next. A section with an `aria-label` is a group
 * in it, named as its label, which is seen, not read.
 */
export function SidebarNav({
  current,
  expanded,
  defaultExpanded,
  onExpandedChange,
  ...props
}: SidebarNavProps) {
  const { side, collapsible } = useSidebarContext();
  const screen = useWidth();
  const collapsed = useCollapsed(screen);
  const [tip] = useState(() => createTooltipController<ReactNode>());
  const handle = usePrimitive(sidebarNav, {
    current,
    expanded,
    defaultExpanded,
    onExpandedChange,
    drawer: screen.mobile,
    tablet: screen.tablet,
    fixed: collapsible === 'none',
  });

  const root = usePart(handle, 'root', {}, props, 'div');

  /*
   * One tooltip for every item of the icon strip, where their labels are hidden: each item is
   * a trigger with its text as the payload. Off while the labels show and in the drawer, and
   * this is the one part that hears it: an item has nothing to re-render when the sidebar folds.
   * It describes the item that opened it (the default), as the app's own tip for the strip
   * does: a shared `type="label"` would name every item with whatever it shows last.
   */
  return (
    <TipContext value={tip}>
      {root}
      <Tooltip controller={tip} disabled={!collapsed}>
        <TooltipContent<ReactNode>
          side={side === 'end' ? 'inline-start' : 'inline-end'}
          sideOffset={10}
        >
          {({ payload }) => payload}
        </TooltipContent>
      </Tooltip>
    </TipContext>
  );
}

export type SidebarIndicatorProps = Omit<PartProps<'div'>, 'children'>;

/**
 * A mark that glides to the current page's item. The first child of SidebarContent, with which it
 * scrolls, so the items are drawn over it; a menu whose footer has pages of its own takes a second
 * one, first in SidebarFooter, and one fades as the other appears.
 *
 * ```tsx
 * <SidebarContent>
 *   <SidebarIndicator />
 *   <SidebarGroup>…</SidebarGroup>
 * </SidebarContent>
 * ```
 *
 * It has no props for its look: the app's CSS colours it, and makes it anything else, a bar at the
 * item's edge for one, from the item's box, which it carries as `--active-item-top`, `-left`,
 * `-width` and `-height`.
 *
 * While a sub-item's list is closed, or folded into the icon strip, it stands on the parent.
 */
export function SidebarIndicator({ render, ...props }: SidebarIndicatorProps) {
  const value = useId();

  return usePart(
    sidebarNav,
    'current',
    { value },
    { ...props, render: withSlot('sidebar-indicator', 'div', render) },
    'div',
  );
}

/** A section's items. With an `aria-label` (its SidebarGroupLabel's text) it is a named group. */
export function SidebarMenu(props: ComponentProps<'ul'>) {
  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined;

  return <ul role={named ? 'group' : 'none'} data-slot="sidebar-menu" {...props} />;
}

export function SidebarMenuItem(props: ComponentProps<'li'>) {
  return <li role="none" data-slot="sidebar-menu-item" {...props} />;
}

export interface SidebarMenuButtonProps extends Omit<PartProps<'button'>, 'value'> {
  /** The item's key, unique in the menu: SidebarNav's `current` names the current one. */
  value: string;
  /** What the item says, as a tooltip in the icon strip, where its label is hidden. */
  tooltip?: ReactNode;
}

/**
 * An item: an icon and an SidebarMenuLabel. Pass `render={<Link href="…" />}` to make it
 * a link. Choosing it closes the mobile drawer. Inside an SidebarMenuSub it is the parent.
 */
export function SidebarMenuButton({ value, tooltip, ...props }: SidebarMenuButtonProps) {
  const { handle } = useSidebarContext();
  const tip = use(TipContext);
  const sub = use(SubContext);

  // Choosing it closes the phone's drawer (on a computer it is closed anyway). The caller's
  // onClick runs first; its preventDefault() keeps the drawer open.
  const own = { onClick: (event: ReactMouseEvent) => closeDrawer(handle, event) };

  const item = <SidebarNavItem value={value} branch={sub !== null} {...mergeProps(own, props)} />;

  if (tooltip === undefined || tip === null) {
    return item;
  }

  // A trigger of SidebarNav's tooltip, always: adding the wrapper on collapse would mount a
  // new element in its final state, and the label would vanish instead of fading. The item's
  // own text names it, which the strip only fades; the tooltip shows that text beside the
  // icon and describes the item while it does. So whatever else the item shows, like a
  // count, goes in the tooltip too.
  return <TooltipTrigger controller={tip} payload={tooltip} render={item} />;
}

/** Fades out in the icon strip, where the sidebar's edge clips it. */
export function SidebarMenuLabel(props: ComponentProps<'span'>) {
  return <span data-slot="sidebar-menu-label" {...props} />;
}

/**
 * Count next to an item, e.g. answers waiting for review. Fades out in the icon strip. Seen,
 * not read: say what it means in the item's text for screen readers (a visually hidden phrase,
 * the item's label hidden instead) and in its `tooltip`, which shows in the strip.
 */
export function SidebarMenuBadge(props: ComponentProps<'span'>) {
  return <span aria-hidden data-slot="sidebar-menu-badge" {...props} />;
}

// ---------------------------------------------------------------- sub-items

export interface SidebarMenuSubProps extends Omit<PartProps<'div'>, 'children'> {
  /** The parent's `value`, as its SidebarMenuButton has it. */
  value: string;
  children?: ReactNode;
}

/**
 * An item with sub-items, inside SidebarMenuItem. The sub-items are written once:
 *
 *   <SidebarMenuSub value="library">
 *     <SidebarMenuButton value="library" render={<Link href="/knowledge" />}>…</SidebarMenuButton>
 *     <SidebarMenuSubPanel aria-label="Knowledge base">
 *       <SidebarMenuSubItem show="flyout">
 *         <SidebarMenuSubButton value="library" render={<Link href="/knowledge" />}>…All materials</SidebarMenuSubButton>
 *       </SidebarMenuSubItem>
 *       <SidebarMenuSubItem>
 *         <SidebarMenuSubButton value="library-topics" render={<Link href="/knowledge/topics" />}>…</SidebarMenuSubButton>
 *       </SidebarMenuSubItem>
 *     </SidebarMenuSubPanel>
 *   </SidebarMenuSub>
 *
 * Open (SidebarNav's `expanded`), the sub-items are a list under the parent; the chevron it
 * puts beside the parent's link opens and closes it for the pointer, → and ← for the keyboard.
 * In the icon strip the list folds away and a flyout shows the same entries beside the icon
 * on hover or focus, instead of a tooltip (give the parent none); → goes into it, ← and
 * Escape come back. In the drawer the list is always open and there is no chevron. Put
 * `data-current` on it while a sub-item is the current page: in the strip, where only the
 * parent is seen, the parent shows as current.
 */
export function SidebarMenuSub({ value, children, ...props }: SidebarMenuSubProps) {
  const element = usePart(
    sidebarNav,
    'sub',
    { value },
    {
      ...props,
      children: (
        <>
          {children}
          <SubTrigger />
        </>
      ),
    },
    'div',
  );

  return <SubContext value={value}>{element}</SubContext>;
}

/**
 * The chevron that opens and closes the sub-items, beside the parent's link: for the pointer,
 * so hidden from screen readers (the parent's `aria-expanded` and the arrows do it).
 * `data-open` while they are open. Last in the markup, in the row's second cell by the grid.
 */
function SubTrigger() {
  const sub = useSub('SidebarMenuSub');

  return usePart(
    sidebarNav,
    'indicator',
    { value: sub },
    { children: <span data-slot="sidebar-nav-indicator-icon" aria-hidden /> },
    'span',
  );
}

/**
 * The sub-items, written once and shown twice: the list under the parent while it is open
 * (it folds away in the icon strip), and the strip's flyout, a group of the tree beside the
 * icon. Its `aria-label`, the parent's name, names both and is the flyout's caption. The
 * sub-items' icons show in the flyout only: in the list, the line under the parent's icon
 * says enough.
 */
export function SidebarMenuSubPanel({
  children,
  ...props
}: Omit<PartProps<'ul'>, 'children'> & { children?: ReactNode }) {
  const sub = useSub('SidebarMenuSubPanel');
  const label = props['aria-label'];
  const panel = usePart(sidebarNav, 'panel', { value: sub }, { ...props, children }, 'ul');
  const flyout = usePart(
    sidebarNav,
    'flyout',
    { value: sub },
    {
      ...(label === undefined ? {} : { 'aria-label': label }),
      children: (
        <>
          {label === undefined ? null : (
            // Seen, not read: the flyout's `aria-label` names it.
            <li aria-hidden role="presentation" data-slot="sidebar-menu-flyout-label">
              {label}
            </li>
          )}
          {children}
        </>
      ),
    },
    'ul',
  );

  return (
    <>
      <PlaceContext value="panel">{panel}</PlaceContext>
      <PlaceContext value="flyout">{flyout}</PlaceContext>
    </>
  );
}

export interface SidebarMenuSubItemProps extends ComponentProps<'li'> {
  /**
   * Only in the icon strip's flyout: the parent's own page ("All materials"), which the list
   * under the parent doesn't repeat (the parent's row above it is that link).
   */
  show?: 'flyout' | undefined;
}

export function SidebarMenuSubItem({ show, ...props }: SidebarMenuSubItemProps) {
  const place = use(PlaceContext);

  if (show !== undefined && show !== place) {
    return null;
  }

  return <li role="none" data-slot="sidebar-menu-sub-item" {...props} />;
}

export interface SidebarMenuSubButtonProps extends Omit<PartProps<'button'>, 'value'> {
  /** The page it opens, by its item's key: in the flyout it is keyed apart, for the same page. */
  value: string;
}

/** A sub-item: its label (an icon too, if any). `render={<Link href="…" />}`; closes the drawer. */
export function SidebarMenuSubButton({ value, ...props }: SidebarMenuSubButtonProps) {
  const { handle } = useSidebarContext();
  const parent = useSub('SidebarMenuSubButton');
  const place = use(PlaceContext);

  const own = { onClick: (event: ReactMouseEvent) => closeDrawer(handle, event) };

  // The flyout repeats the list's entries: its own keys, the same pages.
  return (
    <SidebarNavItem
      value={place === 'flyout' ? `flyout:${value}` : value}
      page={value}
      parent={parent}
      place={place}
      {...mergeProps(own, props)}
    />
  );
}
