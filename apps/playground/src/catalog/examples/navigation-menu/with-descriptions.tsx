'use client';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from '@jobber-space/components/navigation-menu';

// An invented product's site: each page with a line on what it's for.
const products = [
  { title: 'Invoicing', description: 'Send invoices and get paid by card or transfer.' },
  { title: 'Inventory', description: 'Know what is in stock, in every warehouse.' },
  { title: 'Reports', description: 'Sales, margins and taxes, by day or by month.' },
  { title: 'Integrations', description: 'Connect your shop, your bank and your accountant.' },
];

const resources = [
  { title: 'Help centre', description: 'Answers to the questions we hear most.' },
  { title: 'Changelog', description: 'What changed in each release.' },
];

function Links({ links }: { links: { title: string; description: string }[] }) {
  return links.map((link) => (
    <NavigationMenuLink key={link.title} href="#">
      <span className="block font-medium">{link.title}</span>
      <span className="block text-sm text-neutral-muted">{link.description}</span>
    </NavigationMenuLink>
  ));
}

export default function WithDescriptions() {
  return (
    <NavigationMenu aria-label="Site">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="grid w-136 max-w-[calc(100vw-2rem)] grid-cols-1 sm:grid-cols-2">
              <Links links={products} />
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="flex w-72 flex-col">
              <Links links={resources} />
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#">Pricing</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
      <NavigationMenuViewport />
    </NavigationMenu>
  );
}
