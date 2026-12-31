'use client';

import * as Headless from '@ui-sdk/react/tree';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

export { createTreeController, TreeGroup } from '@ui-sdk/react/tree';
import { TreeGroup } from '@ui-sdk/react/tree';
import type { TreeItemData } from '@ui-sdk/react/tree';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';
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
export function Tree<Mode extends Headless.TreeMode = 'single'>({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.Tree<Mode>>> & Look<'tree'>) {
  return (
    <Headless.Tree<Mode>
      {...defined<ComponentProps<typeof Headless.Tree<Mode>>>(withLook('tree', props))}
    >
      {children ?? (props.items ? <TreeItems items={props.items} /> : null)}
    </Headless.Tree>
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
        {item.children ? <TreeItemIndicator /> : <span aria-hidden data-slot="tree-leaf" />}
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

export function TreeItem(props: Loose<ComponentProps<typeof Headless.TreeItem>>) {
  return <Headless.TreeItem {...defined<ComponentProps<typeof Headless.TreeItem>>(props)} />;
}

/** The item's row: what names it, with its indicator first, indented by its depth. */
export function TreeItemLabel(props: Loose<ComponentProps<typeof Headless.TreeItemLabel>>) {
  return (
    <Headless.TreeItemLabel {...defined<ComponentProps<typeof Headless.TreeItemLabel>>(props)} />
  );
}

/** A branch's mark in its label, turned as it opens: a chevron unless given children. */
export function TreeItemIndicator({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.TreeItemIndicator>>) {
  return (
    <Headless.TreeItemIndicator {...defined(props)}>
      {children ?? <span data-slot="tree-indicator-icon" aria-hidden />}
    </Headless.TreeItemIndicator>
  );
}
