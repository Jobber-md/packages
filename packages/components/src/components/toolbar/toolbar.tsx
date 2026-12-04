'use client';

import * as Sdk from '@ui-sdk/react/toolbar';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { toolbarStyles } from './toolbar.styles.js';

// Its controller, ui-sdk's: moves the focus among its items from outside.
export { createToolbarController } from '@ui-sdk/react/toolbar';
export type { ToolbarController } from '@ui-sdk/react/toolbar';

const styles = toolbarStyles();

/**
 * On ui-sdk: one tab stop, arrow keys between the items. Toggles and toggle groups inside
 * join it by themselves; menu and select triggers join through ToolbarButton's `render`.
 */
export function Toolbar({ className, ...props }: Loose<ComponentProps<typeof Sdk.Toolbar>>) {
  return <Sdk.Toolbar className={mergeClass(styles.root(), className)} {...defined(props)} />;
}

export function ToolbarButton({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ToolbarButton>>) {
  return (
    <Sdk.ToolbarButton className={mergeClass(styles.button(), className)} {...defined(props)} />
  );
}

export function ToolbarLink({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ToolbarLink>>) {
  return <Sdk.ToolbarLink className={mergeClass(styles.link(), className)} {...defined(props)} />;
}

/** Across the toolbar: a vertical line in a horizontal toolbar, and the reverse. */
export function ToolbarSeparator({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ToolbarSeparator>>) {
  return (
    <Sdk.ToolbarSeparator
      className={mergeClass(styles.separator(), className)}
      {...defined(props)}
    />
  );
}

export function ToolbarGroup({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ToolbarGroup>>) {
  return <Sdk.ToolbarGroup className={mergeClass(styles.group(), className)} {...defined(props)} />;
}

export function ToolbarInput({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.ToolbarInput>>) {
  return <Sdk.ToolbarInput className={mergeClass(styles.input(), className)} {...defined(props)} />;
}
