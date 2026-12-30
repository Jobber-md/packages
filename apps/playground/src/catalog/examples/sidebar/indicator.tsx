'use client';

import { HomeIcon, PackageIcon, ReceiptTextIcon, SettingsIcon, UsersRoundIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { CSSProperties } from 'react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarIndicator,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuLabel,
  SidebarNav,
  SidebarProvider,
  SidebarTrigger,
} from '@jobber-space/components/sidebar';

const pages: Record<string, { label: string; icon: LucideIcon }> = {
  home: { label: 'Home', icon: HomeIcon },
  orders: { label: 'Orders', icon: ReceiptTextIcon },
  products: { label: 'Products', icon: PackageIcon },
  customers: { label: 'Customers', icon: UsersRoundIcon },
  settings: { label: 'Settings', icon: SettingsIcon },
};

// In an app these stand in its CSS, on :root.
const bar = {
  '--sidebar-indicator-width': '3px',
  '--sidebar-indicator-height': '60%',
  '--sidebar-indicator-radius': '999px',
  '--sidebar-indicator-bg': 'var(--text-primary)',
  '--sidebar-item-selected-bg': 'transparent',
} as CSSProperties;

function Item({ value, onOpen }: { value: string; onOpen: (value: string) => void }) {
  const page = pages[value];

  if (!page) {
    return null;
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton value={value} tooltip={page.label} onClick={() => onOpen(value)}>
        <page.icon aria-hidden />
        <SidebarMenuLabel>{page.label}</SidebarMenuLabel>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export default function Indicator() {
  const [current, setCurrent] = useState('orders');

  return (
    <SidebarProvider>
      <div
        className="flex h-80 w-full max-w-3xl overflow-hidden rounded-lg border border-neutral bg-surface-page"
        style={bar}
      >
        <Sidebar aria-label="Main" drawerLabel="Main">
          <SidebarNav current={current} aria-label="Main">
            <SidebarContent>
              <SidebarIndicator />
              <SidebarGroup>
                <SidebarMenu>
                  <Item value="home" onOpen={setCurrent} />
                  <Item value="orders" onOpen={setCurrent} />
                  <Item value="products" onOpen={setCurrent} />
                  <Item value="customers" onOpen={setCurrent} />
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
              <SidebarIndicator />
              <SidebarMenu>
                <Item value="settings" onOpen={setCurrent} />
              </SidebarMenu>
            </SidebarFooter>
          </SidebarNav>
        </Sidebar>
        <SidebarInset className="gap-4 p-4">
          <header className="flex items-center gap-3">
            <SidebarTrigger label="Toggle the menu" />
            <h2 className="text-heading-3">{pages[current]?.label}</h2>
          </header>
          <p className="text-md text-neutral-muted">The page beside the menu.</p>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
