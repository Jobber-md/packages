'use client';

import * as Sdk from '@ui-sdk/react/toolbar';
import type { ComponentProps } from 'react';

import { mergeClass } from '#/utils/cn.js';

import { toolbarStyles } from './toolbar.styles.js';

const styles = toolbarStyles();

/**
 * On ui-sdk: one tab stop, arrow keys between the items. Toggles and toggle groups inside
 * join it by themselves; menu and select triggers join through ToolbarButton's `render`.
 */
export function Toolbar({ className, ...props }: ComponentProps<typeof Sdk.Toolbar>) {
  return <Sdk.Toolbar className={mergeClass(styles.root(), className)} {...props} />;
}

export function ToolbarButton({ className, ...props }: ComponentProps<typeof Sdk.ToolbarButton>) {
  return <Sdk.ToolbarButton className={mergeClass(styles.button(), className)} {...props} />;
}

export function ToolbarLink({ className, ...props }: ComponentProps<typeof Sdk.ToolbarLink>) {
  return <Sdk.ToolbarLink className={mergeClass(styles.link(), className)} {...props} />;
}

/** Across the toolbar: a vertical line in a horizontal toolbar, and the reverse. */
export function ToolbarSeparator({
  className,
  ...props
}: ComponentProps<typeof Sdk.ToolbarSeparator>) {
  return <Sdk.ToolbarSeparator className={mergeClass(styles.separator(), className)} {...props} />;
}

export function ToolbarGroup({ className, ...props }: ComponentProps<typeof Sdk.ToolbarGroup>) {
  return <Sdk.ToolbarGroup className={mergeClass(styles.group(), className)} {...props} />;
}

export function ToolbarInput({ className, ...props }: ComponentProps<typeof Sdk.ToolbarInput>) {
  return <Sdk.ToolbarInput className={mergeClass(styles.input(), className)} {...props} />;
}
