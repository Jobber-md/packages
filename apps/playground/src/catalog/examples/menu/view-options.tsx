'use client';

import { SlidersHorizontalIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  Menu,
  MenuCheckboxItem,
  MenuCheckboxItemIndicator,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
  MenuSeparator,
  MenuTrigger,
} from '@jobber-space/components/menu';

const sorts = [
  { value: 'due', label: 'Due date' },
  { value: 'name', label: 'Name' },
  { value: 'score', label: 'Best score' },
];

export default function ViewOptions() {
  const [archived, setArchived] = useState(false);
  const [sort, setSort] = useState('due');

  return (
    <div className="flex items-center gap-3">
      <Menu>
        <MenuTrigger render={<Button variant="outline" tone="neutral" />}>
          <SlidersHorizontalIcon aria-hidden />
          View
        </MenuTrigger>
        <MenuContent align="start">
          <MenuCheckboxItem value="archived" checked={archived} onCheckedChange={setArchived}>
            <MenuCheckboxItemIndicator />
            Show archived tests
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuGroup>
            <MenuGroupLabel>Sort by</MenuGroupLabel>
            <MenuRadioGroup value={sort} onValueChange={setSort}>
              {sorts.map((option) => (
                <MenuRadioItem key={option.value} value={option.value}>
                  <MenuRadioItemIndicator />
                  {option.label}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuGroup>
        </MenuContent>
      </Menu>
      <span className="text-sm text-neutral-muted">
        By {sorts.find((option) => option.value === sort)?.label.toLowerCase()}
        {archived ? ', archived included' : ''}
      </span>
    </div>
  );
}
