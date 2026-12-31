'use client';

import {
  CircleUserRoundIcon,
  HomeIcon,
  PackageIcon,
  ReceiptTextIcon,
  SearchIcon,
  UsersRoundIcon,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarPage,
  SidebarProvider,
  SidebarSection,
  SidebarSections,
  SidebarTrigger,
} from '@jobber-space/components/sidebar';

const titles: Record<string, string> = {
  home: 'Home',
  orders: 'All orders',
  returns: 'Returns',
  products: 'Products',
  stock: 'Stock',
  suppliers: 'Suppliers',
  customers: 'Customers',
};

export default function PagesExample() {
  const [current, setCurrent] = useState('orders');

  // In an app each is a link to its page: render={<Link href="/orders" />}.
  const opens = (page: string) => ({ onClick: () => setCurrent(page) });

  return (
    <SidebarProvider collapsible="pages">
      {/* The app's row, as tall as the window in an app; a framed box here. */}
      <div className="flex h-96 w-full max-w-3xl overflow-hidden rounded-lg border border-neutral bg-surface-page">
        <Sidebar aria-label="Main" drawerLabel="Menu">
          {/* The app's own buttons, in the rail over its icons and under them. */}
          <SidebarHeader>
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
              value="sales"
              label="Sales"
              icon={<ReceiptTextIcon aria-hidden />}
              {...opens('orders')}
            >
              <SidebarPage value="orders" {...opens('orders')}>
                All orders
              </SidebarPage>
              <SidebarPage value="returns" {...opens('returns')}>
                Returns
              </SidebarPage>
            </SidebarSection>
            <SidebarSection
              value="catalogue"
              label="Catalogue"
              icon={<PackageIcon aria-hidden />}
              {...opens('products')}
            >
              <SidebarPage value="products" {...opens('products')}>
                Products
              </SidebarPage>
              <SidebarPage value="stock" {...opens('stock')}>
                Stock
              </SidebarPage>
              <SidebarPage value="suppliers" {...opens('suppliers')}>
                Suppliers
              </SidebarPage>
            </SidebarSection>
            {/* One page alone: no column, and the page takes its room. */}
            <SidebarSection
              value="people"
              label="Customers"
              icon={<UsersRoundIcon aria-hidden />}
              {...opens('customers')}
            >
              <SidebarPage value="customers" {...opens('customers')}>
                Customers
              </SidebarPage>
            </SidebarSection>
          </SidebarSections>

          <SidebarFooter>
            <Button variant="ghost" aria-label="Ana’s account">
              <CircleUserRoundIcon aria-hidden />
            </Button>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="gap-4 p-4">
          <header className="flex items-center gap-3">
            {/* For the phone's drawer: beside the rail the app's CSS hides it. */}
            <SidebarTrigger label="Open the menu" />
            <h2 className="text-heading-3">{titles[current]}</h2>
          </header>
          <p className="text-md text-neutral-muted">The page beside the menu.</p>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
