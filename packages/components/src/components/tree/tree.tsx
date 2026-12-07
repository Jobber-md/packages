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
import { TreeGroup } from '@ui-sdk/react/tree';
import type { TreeItemData } from '@ui-sdk/react/tree';
export type { TreeController, TreeItemData } from '@ui-sdk/react/tree';

/**
 * A hierarchy with branches that open and close, on ui-sdk's Tree (the WAI-ARIA tree view):
 * one tab stop, the arrows between the items that show, → and ← open and close, Enter runs
 * `onAction`, typing finds an item. Give the whole hierarchy in `items`, also when you render
 * the rows yourself, so the keyboard and a controller know what closed branches hold; without
 * children it draws them (TreeItems): `<Tree aria-label="Structure" items={items} />`.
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
  children,
  ...props
}: Loose<ComponentProps<typeof Sdk.Tree<Mode>>>) {
  return (
    <Sdk.Tree<Mode>
      {...defined<ComponentProps<typeof Sdk.Tree<Mode>>>(props)}
      className={mergeClass(styles.root(), className)}
    >
      {children ?? (props.items ? <TreeItems items={props.items} /> : null)}
    </Sdk.Tree>
  );
}

/**
 * Items drawn from data, each its label after a chevron (a branch) or the chevron's room
 * (a leaf), its branch's items under it: what a Tree with `items` and no children draws, and
 * what a group of one's own may hold.
 */
export function TreeItems({ items }: { items: readonly TreeItemData[] }) {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value}>
      <TreeItemLabel>
        {item.children ? <TreeItemIndicator /> : <span aria-hidden className={styles.leaf()} />}
        {item.label}
      </TreeItemLabel>
      {item.children ? (
        <TreeGroup>
          <TreeItems items={item.children} />
        </TreeGroup>
      ) : null}
    </TreeItem>
  ));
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
