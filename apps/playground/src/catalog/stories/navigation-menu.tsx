import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from '@jobber-space/components/navigation-menu';
import { navigationMenuStyles } from '@jobber-space/components/navigation-menu/styles';
import { cn } from '@jobber-space/components/utils';

import { attributes, boolean, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(navigationMenuStyles, ['variant']),
  current: boolean(true),
};

const groups = [
  { label: 'Learning', links: ['Tests', 'Knowledge base', 'Assignments'] },
  { label: 'Team', links: ['People', 'Departments', 'Positions'] },
];

export const navigationMenuStory = defineStory({
  slug: 'navigation-menu',
  name: 'NavigationMenu',
  category: 'navigation',
  about:
    'An app’s top links and groups of links behind triggers, all showing in one popup that glides between them',
  module: '@jobber-space/components/navigation-menu',
  imports:
    'NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger, NavigationMenuViewport',
  controls,
  matrix: ['variant'],
  render: ({ variant, current }) => {
    const bar = variant === 'bar';

    return (
      // `bar` is as tall as an app's top bar, so it stands in one here.
      <div
        className={cn(
          'flex w-full max-w-xl items-center',
          bar && 'h-14 rounded-lg border border-neutral bg-surface px-2',
        )}
      >
        <NavigationMenu aria-label="Main" className={cn(bar && 'h-full')}>
          <NavigationMenuList className={cn(bar && 'h-full items-stretch')}>
            {groups.map((group) => (
              <NavigationMenuItem key={group.label}>
                <NavigationMenuTrigger variant={variant}>{group.label}</NavigationMenuTrigger>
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
            <NavigationMenuItem>
              <NavigationMenuLink variant={variant} href="#" current={current}>
                Reports
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
          <NavigationMenuViewport />
        </NavigationMenu>
      </div>
    );
  },
  code: (values) => {
    const variant = attributes(controls, values, ['variant']);

    return `<NavigationMenu aria-label="Main">\n  <NavigationMenuList>\n    <NavigationMenuItem>\n      <NavigationMenuTrigger${variant}>Learning</NavigationMenuTrigger>\n      <NavigationMenuContent>\n        <NavigationMenuLink render={<Link href="/tests" />}>Tests</NavigationMenuLink>\n        …\n      </NavigationMenuContent>\n    </NavigationMenuItem>\n    <NavigationMenuItem>\n      <NavigationMenuLink${variant} render={<Link href="/reports" />}${values.current ? ' current' : ''}>Reports</NavigationMenuLink>\n    </NavigationMenuItem>\n  </NavigationMenuList>\n  <NavigationMenuViewport />\n</NavigationMenu>`;
  },
});
