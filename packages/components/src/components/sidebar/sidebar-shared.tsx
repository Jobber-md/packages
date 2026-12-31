'use client';

import { usePart } from '@ui-sdk/react/primitive';
import type { PartProps, PrimitiveHandle } from '@ui-sdk/react/primitive';
import { createContext, use, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, ReactElement } from 'react';

import { KbdShortcut } from '#/components/kbd/kbd-shortcut.js';
import { Tooltip, TooltipContent, TooltipTrigger } from '#/components/tooltip/tooltip.js';

import type { SidebarCollapsible, SidebarSide } from './sidebar-variants.js';
import { sidebarNav } from './sidebar.primitive.js';
import type { sidebar, SidebarNavItemProps } from './sidebar.primitive.js';

/*
 * What the sidebar's parts (sidebar.tsx) and the two-part menu's (sidebar-sections.tsx) share: the
 * provider's context, where a part is being drawn, the tree's node and a button's tooltip.
 */

export type SidebarHandle = PrimitiveHandle<typeof sidebar>;

/** What never changes after the first render: a provider's value that did would re-render the page. */
export interface SidebarContextValue {
  /** The sidebar primitive: the same object for the provider's life. */
  handle: SidebarHandle;
  /** The keys that toggle it, for the trigger's tooltip. */
  shortcut: string;
  /** The edge of the page it stands at: the writing's start or end. */
  side: SidebarSide;
  /** Whether it folds to its icons (`icon`), never does (`none`), or hides its pages (`pages`). */
  collapsible: SidebarCollapsible;
}

export const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebarContext() {
  const context = use(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used inside <SidebarProvider>');
  }

  return context;
}

/**
 * The first handle of a primitive's instance, for a context. `usePrimitive` returns a copy of it
 * from a render that changes the options (another page, the width a tablet turns out to have), and a
 * context that took the copy would throw away every boundary still streaming below it. A part given
 * the first one reads the same state once the options are in the store, before the paint.
 */
export function useSteady<Handle extends { instance: unknown }>(handle: Handle) {
  const [steady, setSteady] = useState(handle);

  if (steady.instance !== handle.instance) {
    setSteady(handle);

    return handle;
  }

  return steady;
}

/**
 * Where in a two-part menu a part is being drawn. Its children are written once and drawn in the rail
 * and again in the columns of pages, or once in the phone's drawer. `probe` is a section's pages where
 * they aren't shown and only say that they are there. Null in a sidebar of one panel.
 */
export type SidebarRegion = 'rail' | 'pages' | 'drawer' | 'probe';

export const RegionContext = createContext<SidebarRegion | null>(null);

/** Sidebar's own name, which in a two-part menu is the rail's: two strings, as an object would be new each render. */
export const LabelContext = createContext<string | undefined>(undefined);
export const LabelledByContext = createContext<string | undefined>(undefined);

/** The tree's node: a link (or a button) with the item's keys and state. */
export function SidebarNavItem({
  value,
  page,
  parent,
  place,
  branch,
  ...props
}: SidebarNavItemProps & Omit<PartProps<'button'>, 'value'>) {
  return usePart(sidebarNav, 'item', { value, page, parent, place, branch }, props, 'button');
}

/* An item chosen: the phone's drawer closes, the page it opens shows. */
export function closeDrawer(handle: SidebarHandle, event: ReactMouseEvent) {
  handle.api.setDrawerOpen(false, { reason: 'item-press', event: event.nativeEvent });
}

/** A button of the sidebar's with a tooltip of its name and the provider's keys. */
export function ShortcutTooltip({
  label,
  shortcut,
  button,
}: {
  label: string;
  shortcut: string;
  button: ReactElement;
}) {
  return (
    <Tooltip type="label">
      <TooltipTrigger render={button} />
      <TooltipContent>
        {label} <KbdShortcut shortcut={shortcut} aria-hidden />
      </TooltipContent>
    </Tooltip>
  );
}
