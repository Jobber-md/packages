import { ChevronDownIcon, CopyIcon, PencilIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  Menu,
  MenuCheckboxItem,
  MenuCheckboxItemIndicator,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
  MenuSeparator,
  MenuSubmenu,
  MenuSubmenuContent,
  MenuSubmenuTrigger,
  MenuTrigger,
} from '@jobber-space/components/menu';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  side: options(['bottom', 'top', 'left', 'right']),
  align: options(['center', 'start', 'end']),
  submenu: boolean(true),
  choices: boolean(true),
  danger: boolean(true),
};

export const menuStory = defineStory({
  slug: 'menu',
  name: 'Menu',
  category: 'overlays',
  about: 'A list of actions under a button: items, submenus, checkboxes and radio groups',
  module: '@jobber-space/components/menu',
  imports:
    'Menu, MenuCheckboxItem, MenuCheckboxItemIndicator, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuRadioGroup, MenuRadioItem, MenuRadioItemIndicator, MenuSeparator, MenuSubmenu, MenuSubmenuContent, MenuSubmenuTrigger, MenuTrigger',
  controls,
  render: ({ side, align, submenu, choices, danger }) => (
    <Menu>
      <MenuTrigger render={<Button variant="outline" tone="neutral" />}>
        Test actions <ChevronDownIcon aria-hidden />
      </MenuTrigger>
      <MenuContent side={side} align={align}>
        <MenuItem>
          <PencilIcon aria-hidden />
          Edit the test
        </MenuItem>
        <MenuItem>
          <CopyIcon aria-hidden />
          Duplicate
        </MenuItem>
        {submenu && (
          <MenuSubmenu>
            <MenuSubmenuTrigger>Assign to</MenuSubmenuTrigger>
            <MenuSubmenuContent>
              <MenuItem>A department</MenuItem>
              <MenuItem>A group</MenuItem>
              <MenuItem>A person</MenuItem>
            </MenuSubmenuContent>
          </MenuSubmenu>
        )}
        {choices && (
          <>
            <MenuSeparator />
            <MenuCheckboxItem value="shuffle" defaultChecked>
              <MenuCheckboxItemIndicator />
              Shuffle the questions
            </MenuCheckboxItem>
            <MenuSeparator />
            <MenuGroup>
              <MenuGroupLabel>Result</MenuGroupLabel>
              <MenuRadioGroup defaultValue="best">
                <MenuRadioItem value="best">
                  <MenuRadioItemIndicator />
                  Best attempt
                </MenuRadioItem>
                <MenuRadioItem value="last">
                  <MenuRadioItemIndicator />
                  Last attempt
                </MenuRadioItem>
              </MenuRadioGroup>
            </MenuGroup>
          </>
        )}
        {danger && (
          <>
            <MenuSeparator />
            <MenuItem tone="danger">
              <Trash2Icon aria-hidden />
              Delete
            </MenuItem>
          </>
        )}
      </MenuContent>
    </Menu>
  ),
  code: (values) =>
    `<Menu>\n  <MenuTrigger render={<Button variant="outline" tone="neutral" />}>Test actions <ChevronDownIcon aria-hidden /></MenuTrigger>\n  <MenuContent${attributes(controls, values, ['side', 'align'])}>\n    <MenuItem onClick={edit}>…</MenuItem>\n    <MenuItem onClick={duplicate}>…</MenuItem>${values.submenu ? '\n    <MenuSubmenu>\n      <MenuSubmenuTrigger>Assign to</MenuSubmenuTrigger>\n      <MenuSubmenuContent>…</MenuSubmenuContent>\n    </MenuSubmenu>' : ''}${values.choices ? '\n    <MenuSeparator />\n    <MenuCheckboxItem value="shuffle" defaultChecked>\n      <MenuCheckboxItemIndicator />\n      Shuffle the questions\n    </MenuCheckboxItem>\n    <MenuSeparator />\n    <MenuGroup>\n      <MenuGroupLabel>Result</MenuGroupLabel>\n      <MenuRadioGroup defaultValue="best">\n        <MenuRadioItem value="best">\n          <MenuRadioItemIndicator />\n          Best attempt\n        </MenuRadioItem>\n        …\n      </MenuRadioGroup>\n    </MenuGroup>' : ''}${values.danger ? '\n    <MenuSeparator />\n    <MenuItem tone="danger" onClick={remove}>…</MenuItem>' : ''}\n  </MenuContent>\n</Menu>`,
});
