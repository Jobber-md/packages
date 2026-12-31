'use client';

import * as Headless from '@ui-sdk/react/menubar';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

export { createMenubarController } from '@ui-sdk/react/menubar';
export type { MenubarController } from '@ui-sdk/react/menubar';

/**
 * On ui-sdk: a row of menus, one tab stop, arrow keys between the triggers and between
 * open menus. Each `Menu` inside joins it; its menus are always popovers. Its look is the app's CSS,
 * so a `className` of the app's sits above it.
 */
export function Menubar(props: Loose<ComponentProps<typeof Headless.Menubar>> & Look<'menubar'>) {
  return <Headless.Menubar {...defined(withLook('menubar', props))} />;
}
