'use client';

import {
  ClipboardListIcon,
  CornerDownLeftIcon,
  FileTextIcon,
  HouseIcon,
  SearchIcon,
  UserRoundIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';

import {
  Command,
  CommandBody,
  CommandContent,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandInputGroup,
  CommandItem,
  CommandItemEnter,
  CommandItemHint,
  CommandItemText,
  CommandList,
  CommandTitle,
  CommandTrigger,
  CommandTriggerPlaceholder,
} from '@jobber-space/components/command';
import { KbdShortcut } from '@jobber-space/components/kbd';
import { toast } from '@jobber-space/components/toast';

interface Result {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
}

const groups: { value: string; label: string; items: Result[] }[] = [
  {
    value: 'pages',
    label: 'Pages',
    items: [
      { id: 'home', label: 'Home', hint: 'Learning', icon: HouseIcon },
      { id: 'tests', label: 'Tests', hint: 'Content', icon: ClipboardListIcon },
    ],
  },
  {
    value: 'materials',
    label: 'Materials',
    items: [
      { id: 'returns', label: 'Returns and refunds', hint: 'Scripts', icon: FileTextIcon },
      { id: 'greeting', label: 'Greeting the caller', hint: 'Scripts', icon: FileTextIcon },
    ],
  },
  {
    value: 'people',
    label: 'People',
    items: [
      { id: 'ana', label: 'Ana Popescu', hint: 'Customer care', icon: UserRoundIcon },
      { id: 'ion', label: 'Ion Rusu', hint: 'Trainer', icon: UserRoundIcon },
    ],
  },
];

export default function Search() {
  const [open, setOpen] = useState(false);

  // An app's router goes to the result here; choosing one closes the menu.
  const go = (result: Result) => {
    setOpen(false);
    toast.success(`Opening ${result.label}`);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      {/* An app's search usually takes Mod+K; on this page the playground's own search has it. */}
      <CommandTrigger shortcut="mod+j" aria-label="Search" className="w-64">
        <SearchIcon aria-hidden />
        <CommandTriggerPlaceholder>Search</CommandTriggerPlaceholder>
        <KbdShortcut shortcut="mod+j" className="shrink-0" />
      </CommandTrigger>
      <CommandContent>
        <CommandTitle>Search</CommandTitle>
        <Command>
          <CommandInputGroup>
            <SearchIcon aria-hidden />
            <CommandInput aria-label="Search" placeholder="Page, material or person" />
          </CommandInputGroup>
          <CommandBody>
            <CommandEmpty>Nothing found</CommandEmpty>
            <CommandList>
              {groups.map((group) => (
                <CommandGroup key={group.value}>
                  <CommandGroupLabel>{group.label}</CommandGroupLabel>
                  {group.items.map((item) => (
                    <CommandItem
                      key={item.id}
                      value={item.id}
                      label={item.label}
                      onSelect={() => go(item)}
                    >
                      <item.icon aria-hidden />
                      <CommandItemText>{item.label}</CommandItemText>
                      <CommandItemHint>{item.hint}</CommandItemHint>
                      <CommandItemEnter>
                        <CornerDownLeftIcon aria-hidden />
                      </CommandItemEnter>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </CommandBody>
        </Command>
      </CommandContent>
    </CommandDialog>
  );
}
