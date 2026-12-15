'use client';

import { SearchIcon, XIcon } from 'lucide-react';
import { useRef, useState } from 'react';

import {
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@jobber-space/components/input-group';

/** A search's parts, inside the story's group: its button clears what was typed. */
export function SearchGroupDemo({ disabled }: { disabled: boolean }) {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        ref={input}
        type="search"
        aria-label="Search operators"
        placeholder="Search operators"
        value={query}
        onValueChange={setQuery}
      />
      <InputGroupButton
        aria-label="Clear search"
        disabled={disabled}
        onClick={() => {
          setQuery('');
          input.current?.focus();
        }}
      >
        <XIcon aria-hidden />
      </InputGroupButton>
    </>
  );
}
