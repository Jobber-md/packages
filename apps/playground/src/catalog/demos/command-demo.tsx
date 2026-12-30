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
  CommandFooter,
  CommandFooterItem,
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
import type { CommandTriggerVariant } from '@jobber-space/components/command-trigger';
import { Kbd, KbdShortcut } from '@jobber-space/components/kbd';

interface CommandDemoItem {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
}

const groups: { value: string; label: string; items: CommandDemoItem[] }[] = [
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
      { id: 'ion', label: 'Ion Rusu', hint: 'Customer care', icon: UserRoundIcon },
      { id: 'maria', label: 'Maria Popescu', hint: 'Trainer', icon: UserRoundIcon },
    ],
  },
];

/**
 * The command menu from its parts: open state of its own, a choice closes it. An app's trigger
 * takes `shortcut="mod+k"` too, as the story's code says; here that key is the playground's search.
 */
export function CommandDemo({
  variant,
  hints,
  footer,
  placeholder,
}: {
  variant: CommandTriggerVariant | undefined;
  hints: boolean;
  footer: boolean;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandTrigger variant={variant} aria-label="Search" className="w-64">
        <SearchIcon aria-hidden />
        <CommandTriggerPlaceholder>Search</CommandTriggerPlaceholder>
        <KbdShortcut shortcut="mod+k" className="shrink-0" />
      </CommandTrigger>

      <CommandContent>
        <CommandTitle>Search</CommandTitle>
        <Command>
          <CommandInputGroup>
            <SearchIcon aria-hidden />
            <CommandInput aria-label="Search" placeholder={placeholder} />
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
                      onSelect={() => setOpen(false)}
                    >
                      <item.icon aria-hidden />
                      <CommandItemText>{item.label}</CommandItemText>
                      {hints && <CommandItemHint>{item.hint}</CommandItemHint>}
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
        {footer && (
          <CommandFooter aria-hidden>
            <CommandFooterItem>
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
              move
            </CommandFooterItem>
            <CommandFooterItem>
              <Kbd>Enter</Kbd>
              open
            </CommandFooterItem>
            <CommandFooterItem>
              <Kbd>Esc</Kbd>
              close
            </CommandFooterItem>
          </CommandFooter>
        )}
      </CommandContent>
    </CommandDialog>
  );
}
