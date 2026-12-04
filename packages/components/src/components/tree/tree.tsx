'use client';

import * as Sdk from '@ui-sdk/react/tree';
import { ChevronRightIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { treeStyles } from './tree.styles.js';

const styles = treeStyles();

export { createTreeController, TreeGroup } from '@ui-sdk/react/tree';
export type { TreeController, TreeItemData } from '@ui-sdk/react/tree';

/**
 * A hierarchy with branches that open and close, on ui-sdk's Tree (the WAI-ARIA tree view):
 * one tab stop, the arrows between the items that show, → and ← open and close, Enter runs
 * `onAction`, typing finds an item. Give the whole hierarchy in `items`, also when you render
 * the rows yourself, so the keyboard and a controller know what closed branches hold.
 *
 * ```tsx
 * <Tree aria-label="Structure" items={items} mode="none" onAction={open}>
 *   <TreeItem value="sales">
 *     <TreeItemLabel>
 *       <TreeItemIndicator />
 *       Sales
 *     </TreeItemLabel>
 *     <TreeGroup>…</TreeGroup>
 *   </TreeItem>
 * </Tree>
 * ```
 *
 * The indicator and the group are ui-sdk's own, styled from the label and the item.
 */
export function Tree<Mode extends Sdk.TreeMode = 'single'>({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.Tree<Mode>>>) {
  return (
    <Sdk.Tree<Mode>
      {...defined<ComponentProps<typeof Sdk.Tree<Mode>>>(props)}
      className={mergeClass(styles.root(), className)}
    />
  );
}

export function TreeItem({ className, ...props }: Loose<ComponentProps<typeof Sdk.TreeItem>>) {
  return (
    <Sdk.TreeItem
      {...defined<ComponentProps<typeof Sdk.TreeItem>>(props)}
      className={mergeClass(styles.item(), className)}
    />
  );
}

/** The item's row: what names it, with its indicator first, indented by its depth. */
export function TreeItemLabel({
  className,
  ...props
}: Loose<ComponentProps<typeof Sdk.TreeItemLabel>>) {
  return (
    <Sdk.TreeItemLabel
      {...defined<ComponentProps<typeof Sdk.TreeItemLabel>>(props)}
      className={mergeClass(styles.label(), className)}
    />
  );
}

/** A branch's mark in its label, turned as it opens: a chevron unless given children. */
export function TreeItemIndicator({
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.TreeItemIndicator>>) {
  return (
    <Sdk.TreeItemIndicator {...defined(props)}>
      {children ?? <ChevronRightIcon aria-hidden />}
    </Sdk.TreeItemIndicator>
  );
}
