'use client';

import * as Sdk from '@ui-sdk/react/navigation-menu';
import { ChevronDownIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { navigationMenuStyles } from './navigation-menu.styles.js';

type Variant = VariantProps<typeof navigationMenuStyles>['variant'];

const styles = navigationMenuStyles();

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
export function NavigationMenu<T extends string = string>({
  className,
  ...props
}: ComponentProps<typeof Sdk.NavigationMenu<T>>) {
  return (
    <Sdk.NavigationMenu<T> className={mergeClass(styles.root(), className)} {...defined(props)} />
  );
}

export function NavigationMenuList({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.NavigationMenuList>>) {
  return (
    <Sdk.NavigationMenuList className={mergeClass(styles.list(), className)} {...defined(props)} />
  );
}

export function NavigationMenuTrigger({
  variant,
  className,
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.NavigationMenuTrigger>> & { variant?: Variant }) {
  return (
    <Sdk.NavigationMenuTrigger
      className={mergeClass(styles.trigger({ variant }), className)}
      {...defined(props)}
    >
      {(state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          <ChevronDownIcon
            aria-hidden
            className="size-icon-sm text-neutral-subtle transition-transform duration-normal ease-out group-data-open:rotate-180"
          />
        </>
      )}
    </Sdk.NavigationMenuTrigger>
  );
}

export function NavigationMenuContent({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.NavigationMenuContent>>) {
  return (
    <Sdk.NavigationMenuContent
      className={mergeClass(styles.content(), className)}
      {...defined(props)}
    />
  );
}

export function NavigationMenuLink({
  variant,
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.NavigationMenuLink>> & { variant?: Variant }) {
  return (
    <Sdk.NavigationMenuLink
      className={mergeClass(styles.link({ variant }), className)}
      {...defined(props)}
    />
  );
}

/** The popup: 8px below the trigger, 8px clear of the viewport edges. */
export function NavigationMenuViewport({
  className,
  sideOffset = 8,
  collisionPadding = 8,
  ...props
}: Loose<ComponentProps<typeof Sdk.NavigationMenuViewport>>) {
  return (
    <Sdk.NavigationMenuViewport
      className={mergeClass(styles.viewport(), className)}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      {...defined(props)}
    />
  );
}
