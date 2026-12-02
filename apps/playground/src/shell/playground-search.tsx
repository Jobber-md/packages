'use client';

import { CornerDownLeftIcon, SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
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
import { Kbd, KbdShortcut } from '@jobber-space/components/kbd';
import { useShortcut } from '@jobber-space/components/shortcuts';

import { componentHref, storiesByCategory } from '#/catalog/catalog';
import { foundations } from '#/foundations/foundations';

const groups = storiesByCategory();

/**
 * The search in the bar: every component by category, then the foundations, in the kit's
 * command menu. Mod+K or "/" opens it from any page; a choice opens its page. A component
 * is found by its name, or by a word of what it is (`about`).
 */
export function PlaygroundSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useShortcut('mod+k', () => setOpen(true), { description: 'Search components' });
  useShortcut('/', () => setOpen(true), { description: 'Search components' });

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandTrigger variant="outline" aria-label="Search components" className="w-40 sm:w-64">
        <SearchIcon aria-hidden />
        <CommandTriggerPlaceholder>Search components</CommandTriggerPlaceholder>
        <KbdShortcut shortcut="mod+k" className="shrink-0 max-sm:hidden" />
      </CommandTrigger>

      <CommandContent>
        <CommandTitle>Search components</CommandTitle>
        <Command>
          <CommandInputGroup>
            <SearchIcon aria-hidden />
            <CommandInput aria-label="Search components" placeholder="Button, dialog, tabs…" />
          </CommandInputGroup>
          <CommandBody>
            <CommandEmpty>Nothing found. Try a component’s name: button, card, tabs.</CommandEmpty>
            <CommandList>
              {groups.map((group) => (
                <CommandGroup key={group.category}>
                  <CommandGroupLabel>{group.title}</CommandGroupLabel>
                  {group.stories.map((story) => (
                    <CommandItem
                      key={story.slug}
                      value={story.slug}
                      label={story.name}
                      keywords={story.about.split(/\W+/).filter(Boolean)}
                      onSelect={() => go(componentHref(story.slug))}
                    >
                      <CommandItemText>{story.name}</CommandItemText>
                      <CommandItemHint>{story.about}</CommandItemHint>
                      <CommandItemEnter>
                        <CornerDownLeftIcon aria-hidden />
                      </CommandItemEnter>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
              <CommandGroup>
                <CommandGroupLabel>Foundations</CommandGroupLabel>
                {foundations.map((entry) => (
                  <CommandItem
                    key={entry.slug}
                    value={entry.slug}
                    label={entry.title}
                    keywords={entry.about.split(/\W+/).filter(Boolean)}
                    onSelect={() => go(`/${entry.slug}`)}
                  >
                    <CommandItemText>{entry.title}</CommandItemText>
                    <CommandItemHint>{entry.about}</CommandItemHint>
                    <CommandItemEnter>
                      <CornerDownLeftIcon aria-hidden />
                    </CommandItemEnter>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </CommandBody>
        </Command>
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
      </CommandContent>
    </CommandDialog>
  );
}
