'use client';

import { useState } from 'react';

import { Tree } from '@jobber-space/components/tree';
import type { TreeItemData } from '@jobber-space/components/tree';

// An invented shop's categories.
const categories: TreeItemData[] = [
  {
    value: 'home',
    label: 'Home and garden',
    children: [
      {
        value: 'kitchen',
        label: 'Kitchen',
        children: [
          { value: 'cookware', label: 'Cookware' },
          { value: 'knives', label: 'Knives' },
        ],
      },
      { value: 'garden', label: 'Garden tools' },
    ],
  },
  {
    value: 'sports',
    label: 'Sports',
    children: [
      { value: 'running', label: 'Running' },
      { value: 'cycling', label: 'Cycling' },
    ],
  },
  { value: 'gifts', label: 'Gift cards' },
];

// A category's name by its value, at any depth.
function labelOf(items: TreeItemData[], value: string): string | undefined {
  for (const item of items) {
    const found = item.value === value ? item.label : labelOf(item.children ?? [], value);

    if (found) {
      return found;
    }
  }

  return undefined;
}

export default function Usage() {
  const [category, setCategory] = useState<string | null>('knives');

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Tree
        aria-label="Categories"
        items={categories}
        value={category}
        onValueChange={setCategory}
        defaultExpanded={['home', 'kitchen']}
      />
      <p className="text-sm text-neutral-muted" aria-live="polite">
        {category ? `Showing ${labelOf(categories, category) ?? category}` : 'No category chosen'}
      </p>
    </div>
  );
}
