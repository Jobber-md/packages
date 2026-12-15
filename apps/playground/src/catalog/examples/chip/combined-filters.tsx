'use client';

import { useState } from 'react';

import { Chip, ChipGroup } from '@jobber-space/components/chip';

const restaurants = [
  { name: 'The Green Fork', tags: ['vegan', 'open-now'] },
  { name: 'Casa Mia', tags: ['delivery', 'open-now'] },
  { name: 'Leaf & Grain', tags: ['vegan', 'delivery'] },
  { name: 'Harbour Grill', tags: ['delivery'] },
];

const tags = [
  { value: 'open-now', label: 'Open now' },
  { value: 'delivery', label: 'Delivers' },
  { value: 'vegan', label: 'Vegan' },
];

export default function CombinedFilters() {
  // None pressed shows every place; each pressed chip narrows the list further.
  const [pressed, setPressed] = useState<string[]>([]);

  const shown = restaurants.filter((place) => pressed.every((tag) => place.tags.includes(tag)));

  return (
    <div className="flex w-96 flex-col gap-3">
      <ChipGroup aria-label="Filters" multiple value={pressed} onValueChange={setPressed}>
        {tags.map((tag) => (
          <Chip key={tag.value} value={tag.value}>
            {tag.label}
          </Chip>
        ))}
      </ChipGroup>
      <ul className="flex flex-col gap-1 text-md text-neutral">
        {shown.map((place) => (
          <li key={place.name}>{place.name}</li>
        ))}
      </ul>
    </div>
  );
}
