'use client';

import { CornerDownLeftIcon, SearchIcon, UserRoundIcon } from 'lucide-react';
import { useState } from 'react';

import { useAsyncOptions } from '@jobber-space/components/async-options';
import type { AsyncOptionsContext } from '@jobber-space/components/async-options';
import {
  Command,
  CommandBody,
  CommandContent,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandInputGroup,
  CommandItem,
  CommandItemEnter,
  CommandItemHint,
  CommandItemText,
  CommandList,
  CommandStatus,
  CommandTitle,
  CommandTrigger,
  CommandTriggerPlaceholder,
} from '@jobber-space/components/command';
import { toast } from '@jobber-space/components/toast';

interface Person {
  id: string;
  name: string;
  team: string;
}

const everyone: Person[] = [
  { id: 'ana', name: 'Ana Popescu', team: 'Customer care' },
  { id: 'ion', name: 'Ion Rusu', team: 'Training' },
  { id: 'elena', name: 'Elena Ciobanu', team: 'Customer care' },
  { id: 'victor', name: 'Victor Lungu', team: 'Sales' },
  { id: 'maria', name: 'Maria Cojocaru', team: 'Sales' },
];

// An invented search on a server: half a second, then the people whose name matches.
async function searchPeople(query: string, { signal }: AsyncOptionsContext) {
  await new Promise<void>((done) => setTimeout(done, 500));

  signal.throwIfAborted();

  const text = query.trim().toLowerCase();

  return everyone.filter((person) => person.name.toLowerCase().includes(text));
}

export default function ServerSearch() {
  const [open, setOpen] = useState(false);
  const people = useAsyncOptions(searchPeople, { immediate: true });

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandTrigger variant="outline" aria-label="Find a person" className="w-64">
        <SearchIcon aria-hidden />
        <CommandTriggerPlaceholder>Find a person</CommandTriggerPlaceholder>
      </CommandTrigger>
      <CommandContent>
        <CommandTitle>Find a person</CommandTitle>
        {/* The server already filtered the results: the menu shows them as they come. */}
        <Command
          filter={false}
          query={people.query}
          onQueryChange={(query) => people.setQuery(query)}
          status={people.status}
        >
          <CommandInputGroup>
            <SearchIcon aria-hidden />
            <CommandInput aria-label="Find a person" placeholder="Name" />
          </CommandInputGroup>
          <CommandBody>
            <CommandStatus>
              {(state) => (state.loading ? 'Searching…' : `${state.count} found`)}
            </CommandStatus>
            <CommandEmpty>Nobody by that name</CommandEmpty>
            <CommandList>
              {people.items.map((person) => (
                <CommandItem
                  key={person.id}
                  value={person.id}
                  label={person.name}
                  onSelect={() => {
                    setOpen(false);
                    toast.success(`Opening ${person.name}`);
                  }}
                >
                  <UserRoundIcon aria-hidden />
                  <CommandItemText>{person.name}</CommandItemText>
                  <CommandItemHint>{person.team}</CommandItemHint>
                  <CommandItemEnter>
                    <CornerDownLeftIcon aria-hidden />
                  </CommandItemEnter>
                </CommandItem>
              ))}
            </CommandList>
          </CommandBody>
        </Command>
      </CommandContent>
    </CommandDialog>
  );
}
