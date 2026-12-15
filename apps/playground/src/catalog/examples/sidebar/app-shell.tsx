'use client';

import { HomeIcon, PackageIcon, ReceiptTextIcon, SettingsIcon, UsersRoundIcon } from 'lucide-react';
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

function Item({ value, onOpen }: { value: string; onOpen: (value: string) => void }) {
  const page = pages[value];

  if (!page) {
    return null;
  }

  return (
    <SidebarMenuItem>
      {/* In an app the item is a link to its page: render={<Link href="/orders" />}. */}
      <SidebarMenuButton value={value} tooltip={page.label} onClick={() => onOpen(value)}>
        <page.icon aria-hidden />
        <SidebarMenuLabel>{page.label}</SidebarMenuLabel>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export default function AppShell() {
  const [current, setCurrent] = useState('orders');

  return (
    <SidebarProvider>
      {/* The app's row, as tall as the window in an app; a framed box here. */}
      <div className="flex h-96 w-full max-w-3xl overflow-hidden rounded-lg border border-neutral bg-surface-page">
        <Sidebar aria-label="Main" drawerLabel="Main">
          <SidebarHeader>
            <SidebarBrand
              mark={
                <span
                  aria-hidden
                  className="flex size-full items-center justify-center rounded-md bg-brand-action text-sm font-semibold text-on-brand-action"
                >
                  N
                </span>
              }
            >
              Northwind
            </SidebarBrand>
          </SidebarHeader>
          <SidebarNav current={current} aria-label="Main">
            <SidebarContent>
              <SidebarGroup>
                <SidebarMenu>
                  <Item value="home" onOpen={setCurrent} />
                  <Item value="orders" onOpen={setCurrent} />
                </SidebarMenu>
              </SidebarGroup>
              <SidebarGroup>
                <SidebarGroupLabel>Catalogue</SidebarGroupLabel>
                <SidebarMenu aria-label="Catalogue">
                  <Item value="products" onOpen={setCurrent} />
                  <Item value="customers" onOpen={setCurrent} />
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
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
