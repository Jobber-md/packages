'use client';

import { SearchIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@jobber-space/components/empty';
import { IconTile } from '@jobber-space/components/icon-tile';
import { Input } from '@jobber-space/components/input';

const customers = ['Ana Popescu', 'Ion Rusu', 'Maria Ceban', 'Victor Lungu'];

export default function NoResults() {
  const [query, setQuery] = useState('Elena');
  const found = customers.filter((name) => name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Input
        type="search"
        aria-label="Search customers"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {found.length > 0 ? (
        <ul className="text-md text-neutral">
          {found.map((name) => (
            <li key={name} className="border-b border-neutral py-2">
              {name}
            </li>
          ))}
        </ul>
      ) : (
        <Empty variant="muted">
          <IconTile variant="soft" tone="neutral" size="lg" className="rounded-full">
            <SearchIcon aria-hidden />
          </IconTile>
          <EmptyHeader>
            <EmptyTitle>No customers match “{query}”</EmptyTitle>
            <EmptyDescription>Check the spelling, or search by another name.</EmptyDescription>
          </EmptyHeader>
          <EmptyActions>
            <Button size="sm" variant="outline" tone="neutral" onClick={() => setQuery('')}>
              Clear the search
            </Button>
          </EmptyActions>
        </Empty>
      )}
    </div>
  );
}
