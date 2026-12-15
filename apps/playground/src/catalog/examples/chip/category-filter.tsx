'use client';

import { useState } from 'react';

import { Chip, ChipCount, ChipGroup } from '@jobber-space/components/chip';

const articles = [
  { title: 'Setting up your first invoice', category: 'billing' },
  { title: 'Inviting your team', category: 'accounts' },
  { title: 'Refunds and credit notes', category: 'billing' },
  { title: 'Two-step sign-in', category: 'accounts' },
  { title: 'Exporting your data', category: 'data' },
];

const categories = [
  { value: 'billing', label: 'Billing' },
  { value: 'accounts', label: 'Accounts' },
  { value: 'data', label: 'Data' },
];

export default function CategoryFilter() {
  // One chip at a time: "All" is the filter turned off.
  const [category, setCategory] = useState('all');

  const shown =
    category === 'all' ? articles : articles.filter((article) => article.category === category);

  return (
    <div className="flex w-96 flex-col gap-3">
      <ChipGroup
        aria-label="Categories"
        value={[category]}
        onValueChange={(next) => setCategory(next[0] ?? 'all')}
      >
        <Chip value="all">
          All
          <ChipCount>{articles.length}</ChipCount>
        </Chip>
        {categories.map((item) => (
          <Chip key={item.value} value={item.value}>
            {item.label}
            <ChipCount>
              {articles.filter((article) => article.category === item.value).length}
            </ChipCount>
          </Chip>
        ))}
      </ChipGroup>
      <ul className="flex flex-col gap-1 text-md text-neutral">
        {shown.map((article) => (
          <li key={article.title}>{article.title}</li>
        ))}
      </ul>
    </div>
  );
}
