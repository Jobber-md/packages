'use client';

import * as Sdk from '@ui-sdk/react/menubar';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { menubarStyles } from './menubar.styles.js';

export { createMenubarController } from '@ui-sdk/react/menubar';
export type { MenubarController } from '@ui-sdk/react/menubar';

/**
 * On ui-sdk: a row of menus, one tab stop, arrow keys between the triggers and between
 * open menus. Each `Menu` inside joins it; its menus are always popovers.
 */
export function Menubar({ className, ...props }: Loose<ComponentProps<typeof Sdk.Menubar>>) {
  return <Sdk.Menubar className={mergeClass(menubarStyles(), className)} {...defined(props)} />;
}
