import type { ReactNode } from 'react';

import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
} from '@jobber-space/components/tree';
import type { TreeItemData } from '@jobber-space/components/tree';

import { attributes, boolean } from '../controls';
import { defineStory } from '../story';

const controls = {
  expanded: boolean(true),
  disabled: boolean(),
  // Rows written by hand, for a label of one's own; without, the tree draws them from `items`.
  composed: boolean(),
};

const structure: TreeItemData[] = [
  {
    value: 'company',
    label: 'Northwind Contact',
    children: [
      {
        value: 'operations',
        label: 'Operations',
        children: [
          {
            value: 'telecom',
            label: 'Telecom hotline',
            children: [
              { value: 'shift-a', label: 'Shift A' },
              { value: 'shift-b', label: 'Shift B' },
            ],
          },
          { value: 'retail', label: 'Retail orders' },
        ],
      },
      { value: 'quality', label: 'Quality control' },
      { value: 'training', label: 'Training' },
    ],
  },
];

const branches = ['company', 'operations', 'telecom'];

function rows(items: TreeItemData[]): ReactNode {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value}>
      <TreeItemLabel>
        {item.children ? <TreeItemIndicator /> : <span aria-hidden className="size-6 shrink-0" />}
        {item.label}
      </TreeItemLabel>
      {item.children ? <TreeGroup>{rows(item.children)}</TreeGroup> : null}
    </TreeItem>
  ));
}

export const treeStory = defineStory({
  slug: 'tree',
  name: 'Tree',
  category: 'data',
  about: 'A hierarchy with branches that open and close, one tab stop and the arrows inside',
  module: '@jobber-space/components/tree',
  imports: 'Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel',
  controls,
  render: ({ expanded, disabled, composed }) => (
    // A new key per first state: defaultExpanded is read once, on mount.
    <Tree
      key={String(expanded)}
      aria-label="Structure"
      items={structure}
      defaultExpanded={expanded ? branches : []}
      disabled={disabled}
      className="w-80"
    >
      {composed ? rows(structure) : undefined}
    </Tree>
  ),
  code: (values) =>
    !values.composed
      ? `<Tree aria-label="Structure" items={items}${values.expanded ? ' defaultExpanded={["company"]}' : ''}${attributes(controls, values, ['disabled'])} />`
      : `<Tree aria-label="Structure" items={items}${values.expanded ? ' defaultExpanded={["company"]}' : ''}${attributes(controls, values, ['disabled'])}>\n  <TreeItem value="company">\n    <TreeItemLabel>\n      <TreeItemIndicator />\n      Northwind Contact\n    </TreeItemLabel>\n    <TreeGroup>…</TreeGroup>\n  </TreeItem>\n</Tree>`,
});
