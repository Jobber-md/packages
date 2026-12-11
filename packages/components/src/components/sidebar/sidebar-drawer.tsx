'use client';

import { useState } from 'react';
import type { ComponentProps } from 'react';

import { Drawer, DrawerBackdrop, DrawerPopup } from '#/components/drawer/drawer.js';

import type { SidebarSide } from './sidebar-variants.js';

export interface SidebarDrawerProps extends ComponentProps<typeof DrawerPopup> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The edge it comes from: the sidebar's side, `start` or `end` of the writing. */
  side: SidebarSide;
}

/**
 * The sidebar on a phone: a drawer from its side around the same menu. A chunk of its own,
 * which Sidebar loads on a phone only (sidebar.tsx says why).
 */
export function SidebarDrawer({ open, onOpenChange, side, ...props }: SidebarDrawerProps) {
  /*
   * In the page from its first opening on, hidden while closed: otherwise every opening
   * mounts the whole menu again, about 175 components in the sheet's first frame, and
   * forgets the sub-items opened by hand and the scroll. Not before it: a visit that never
   * opens the drawer doesn't build the menu.
   */
  const [kept, setKept] = useState(open);

  if (open && !kept) {
    setKept(true);
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} side={side}>
      <DrawerBackdrop />
      <DrawerPopup {...props} keepMounted={kept} />
    </Drawer>
  );
}
