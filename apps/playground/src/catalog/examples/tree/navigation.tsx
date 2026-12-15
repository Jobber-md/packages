'use client';

import { FileTextIcon, FolderIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
} from '@jobber-space/components/tree';
import type { TreeItemData } from '@jobber-space/components/tree';

// An invented help centre's articles, in sections.
const articles: TreeItemData[] = [
  {
    value: 'start',
    label: 'Getting started',
    children: [
      { value: 'account', label: 'Create an account' },
      { value: 'invite', label: 'Invite your team' },
    ],
  },
  {
    value: 'billing',
    label: 'Billing',
    children: [
      { value: 'plans', label: 'Plans and prices' },
      { value: 'refunds', label: 'Refunds' },
    ],
  },
];

// The rows written by hand, for an icon before each label.
function rows(items: TreeItemData[]): ReactNode {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value}>
      <TreeItemLabel>
        {item.children ? <TreeItemIndicator /> : <span aria-hidden className="size-6 shrink-0" />}
        {item.children ? (
          <FolderIcon aria-hidden className="size-icon-sm shrink-0 text-neutral-subtle" />
        ) : (
          <FileTextIcon aria-hidden className="size-icon-sm shrink-0 text-neutral-subtle" />
        )}
        {item.label}
      </TreeItemLabel>
      {item.children ? <TreeGroup>{rows(item.children)}</TreeGroup> : null}
    </TreeItem>
  ));
}

export default function Navigation() {
  const [current, setCurrent] = useState('refunds');

  return (
    <Tree
      aria-label="Help centre"
      items={articles}
      // Pages, not a choice: the tree marks the one open and opens its section.
      mode="none"
      current={current}
      onAction={setCurrent}
      className="w-full max-w-xs"
    >
      {rows(articles)}
    </Tree>
  );
}
