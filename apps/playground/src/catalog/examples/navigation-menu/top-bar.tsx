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

// An invented shop admin's sections.
const groups = [
  { label: 'Catalogue', links: ['Products', 'Categories', 'Price lists'] },
  { label: 'Sales', links: ['Orders', 'Invoices', 'Refunds'] },
];

export default function TopBar() {
  return (
    <header className="flex h-14 w-full max-w-2xl items-center gap-4 rounded-lg border border-neutral bg-surface px-4">
      <span className="text-md font-semibold">Northwind</span>
      {/* `bar` links are as tall as the bar, so the menu fills its height. */}
      <NavigationMenu aria-label="Main" className="h-full">
        <NavigationMenuList className="h-full items-stretch">
          <NavigationMenuItem>
            <NavigationMenuLink variant="bar" href="#" current>
              Dashboard
            </NavigationMenuLink>
          </NavigationMenuItem>
          {groups.map((group) => (
            <NavigationMenuItem key={group.label}>
              <NavigationMenuTrigger variant="bar">{group.label}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="flex w-48 flex-col">
                  {group.links.map((link) => (
                    <NavigationMenuLink key={link} href="#">
                      {link}
                    </NavigationMenuLink>
                  ))}
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
        <NavigationMenuViewport />
      </NavigationMenu>
    </header>
  );
}
