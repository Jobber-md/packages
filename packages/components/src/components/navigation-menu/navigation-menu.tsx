'use client';

import * as Headless from '@ui-sdk/react/navigation-menu';
import { ChevronDownIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import type { NavigationMenuVariant } from './navigation-menu-variants.js';

export { createNavigationMenuController, NavigationMenuItem } from '@ui-sdk/react/navigation-menu';
export type { NavigationMenuController } from '@ui-sdk/react/navigation-menu';

/**
 * On ui-sdk: a <nav> of links and of triggers that show groups of links. Every open
 * content shows in one NavigationMenuViewport, the popup, which takes the placement props
 * and sits in the browser's top layer, in place; there is no portal or positioner. Give
 * the menu an `aria-label`; `current` on a link marks the page you're on.
 *
 * ```tsx
 * <NavigationMenu aria-label="Main">
 *   <NavigationMenuList>
 *     <NavigationMenuItem>
 *       <NavigationMenuTrigger>…</NavigationMenuTrigger>
 *       <NavigationMenuContent>
 *         <NavigationMenuLink render={<Link href="/tests" />}>…</NavigationMenuLink>
 *       </NavigationMenuContent>
 *     </NavigationMenuItem>
 *   </NavigationMenuList>
 *   <NavigationMenuViewport />
 * </NavigationMenu>
 * ```
 */
export function NavigationMenu<T extends string = string>(
  props: Loose<ComponentProps<typeof Headless.NavigationMenu<T>>>,
) {
  return <Headless.NavigationMenu<T> {...defined(props)} />;
}

export function NavigationMenuList(
  props: Loose<ComponentProps<typeof Headless.NavigationMenuList>>,
) {
  return <Headless.NavigationMenuList {...defined(props)} />;
}

export function NavigationMenuTrigger({
  variant = 'default',
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.NavigationMenuTrigger>> & {
  variant?: NavigationMenuVariant | undefined;
}) {
  return (
    <Headless.NavigationMenuTrigger data-variant={variant} {...defined(props)}>
      {(state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          <ChevronDownIcon data-slot="navigation-menu-chevron" aria-hidden />
        </>
      )}
    </Headless.NavigationMenuTrigger>
  );
}

export function NavigationMenuContent(
  props: Loose<ComponentProps<typeof Headless.NavigationMenuContent>>,
) {
  return <Headless.NavigationMenuContent {...defined(props)} />;
}

export function NavigationMenuLink({
  variant = 'default',
  ...props
}: Loose<ComponentProps<typeof Headless.NavigationMenuLink>> & {
  variant?: NavigationMenuVariant | undefined;
}) {
  return <Headless.NavigationMenuLink data-variant={variant} {...defined(props)} />;
}

/** The popup: 8px below the trigger, 8px clear of the viewport edges. */
export function NavigationMenuViewport({
  sideOffset = 8,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Headless.NavigationMenuViewport>>) {
  return (
    <Headless.NavigationMenuViewport
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
    />
  );
}
