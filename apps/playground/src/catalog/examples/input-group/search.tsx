'use client';

import { SearchIcon, XIcon } from 'lucide-react';
import { useRef, useState } from 'react';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@jobber-space/components/input-group';

const people = ['Ana Rusu', 'Ion Ceban', 'Maria Lungu', 'Victor Popa'];

export default function Search() {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const found = people.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="flex w-72 flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          ref={input}
          type="search"
          aria-label="Search people"
          placeholder="Search people"
          value={query}
          onValueChange={setQuery}
        />
        {/* There is something to clear only once something is typed. */}
        {query ? (
          <InputGroupButton
            aria-label="Clear the search"
            onClick={() => {
              setQuery('');
              // The button goes away with the text, so the focus goes back to the input.
              input.current?.focus();
            }}
          >
            <XIcon aria-hidden />
          </InputGroupButton>
        ) : null}
      </InputGroup>
      <ul className="text-md text-neutral">
        {found.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
}
