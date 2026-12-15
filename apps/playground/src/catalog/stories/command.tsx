import { commandTriggerVariants } from '@jobber-space/components/command-trigger';

import { boolean, options, text } from '../controls';
import { CommandDemo } from '../demos/command-demo';
import { defineStory } from '../story';

const controls = {
  variant: options(commandTriggerVariants.variant, 'raised'),
  hints: boolean(true),
  footer: boolean(true),
  placeholder: text('Page, material or person'),
};

export const commandStory = defineStory({
  slug: 'command',
  name: 'Command',
  category: 'overlays',
  about: 'A search over pages, materials and people in a dialog: type, move with the arrows, Enter',
  module: '@jobber-space/components/command',
  imports:
    'Command, CommandBody, CommandContent, CommandDialog, CommandEmpty, CommandFooter, CommandFooterItem, CommandGroup, CommandGroupLabel, CommandInput, CommandInputGroup, CommandItem, CommandItemEnter, CommandItemHint, CommandItemText, CommandList, CommandTitle, CommandTrigger, CommandTriggerPlaceholder',
  controls,
  render: ({ variant, hints, footer, placeholder }) => (
    <CommandDemo variant={variant} hints={hints} footer={footer} placeholder={placeholder} />
  ),
  code: (values) =>
    `<CommandDialog open={open} onOpenChange={setOpen}>\n  <CommandTrigger${values.variant === 'outline' ? ' variant="outline"' : ''} shortcut="mod+k" aria-label="Search">\n    <SearchIcon aria-hidden />\n    <CommandTriggerPlaceholder>Search</CommandTriggerPlaceholder>\n    <KbdShortcut shortcut="mod+k" />\n  </CommandTrigger>\n  <CommandContent>\n    <CommandTitle>Search</CommandTitle>\n    <Command>\n      <CommandInputGroup>\n        <SearchIcon aria-hidden />\n        <CommandInput aria-label="Search" placeholder="${values.placeholder}" />\n      </CommandInputGroup>\n      <CommandBody>\n        <CommandEmpty>Nothing found</CommandEmpty>\n        <CommandList>\n          {groups.map((group) => (\n            <CommandGroup key={group.value}>\n              <CommandGroupLabel>{group.label}</CommandGroupLabel>\n              {group.items.map((item) => (\n                <CommandItem key={item.id} value={item.id} label={item.label} onSelect={() => go(item)}>\n                  <item.icon aria-hidden />\n                  <CommandItemText>{item.label}</CommandItemText>${values.hints ? '\n                  <CommandItemHint>{item.hint}</CommandItemHint>' : ''}\n                  <CommandItemEnter>\n                    <CornerDownLeftIcon aria-hidden />\n                  </CommandItemEnter>\n                </CommandItem>\n              ))}\n            </CommandGroup>\n          ))}\n        </CommandList>\n      </CommandBody>\n    </Command>${values.footer ? '\n    <CommandFooter aria-hidden>\n      <CommandFooterItem><Kbd>Esc</Kbd> close</CommandFooterItem>\n      …\n    </CommandFooter>' : ''}\n  </CommandContent>\n</CommandDialog>`,
});
