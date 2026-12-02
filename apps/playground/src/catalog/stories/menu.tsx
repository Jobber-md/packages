import { ChevronDownIcon, CopyIcon, EllipsisIcon, PencilIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { IconButton } from '@jobber-space/components/icon-button';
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
  MenuSheetTitle,
  MenuSubmenu,
  MenuSubmenuContent,
  MenuSubmenuTrigger,
  MenuTrigger,
} from '@jobber-space/components/menu';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  // `row`: a row's ⋯, a ghost IconButton; the sheet's title shows once it opens as a sheet.
  trigger: options(['button', 'row']),
  presentation: options(['popover', 'auto', 'sheet']),
  side: options(['bottom', 'top', 'left', 'right']),
  align: options(['center', 'start', 'end']),
  submenu: boolean(true),
  choices: boolean(true),
  danger: boolean(true),
  // Delete can't run now, and says why on its second line.
  blocked: boolean(),
};

export const menuStory = defineStory({
  slug: 'menu',
  name: 'Menu',
  category: 'overlays',
  about:
    'A list of actions under a button or a row’s ⋯: items, submenus, checkboxes and radio groups; a bottom sheet on a phone',
  module: '@jobber-space/components/menu',
  imports:
    'Menu, MenuCheckboxItem, MenuCheckboxItemIndicator, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuRadioGroup, MenuRadioItem, MenuRadioItemIndicator, MenuSeparator, MenuSheetTitle, MenuSubmenu, MenuSubmenuContent, MenuSubmenuTrigger, MenuTrigger',
  controls,
  render: ({ trigger, presentation, side, align, submenu, choices, danger, blocked }) => (
    <Menu {...(presentation !== 'popover' && { presentation })}>
      {trigger === 'row' ? (
        <MenuTrigger
          render={
            <IconButton
              variant="ghost"
              tone="neutral"
              size="sm"
              aria-label="Actions for Customer care basics"
            />
          }
        >
          <EllipsisIcon aria-hidden />
        </MenuTrigger>
      ) : (
        <MenuTrigger render={<Button variant="outline" tone="neutral" />}>
          Test actions <ChevronDownIcon aria-hidden />
        </MenuTrigger>
      )}
      <MenuContent side={side} align={align}>
        <MenuSheetTitle>Customer care basics</MenuSheetTitle>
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
            <MenuItem
              tone="danger"
              disabled={blocked}
              disabledReason="5 people have this role. Give them another one first."
            >
              <Trash2Icon aria-hidden />
              Delete
            </MenuItem>
          </>
        )}
      </MenuContent>
    </Menu>
  ),
  code: (values) =>
    `<Menu${attributes(controls, values, ['presentation'])}>\n  ${values.trigger === 'row' ? '<MenuTrigger render={<IconButton variant="ghost" tone="neutral" size="sm" aria-label="Actions for Customer care basics" />}>\n    <EllipsisIcon aria-hidden />\n  </MenuTrigger>' : '<MenuTrigger render={<Button variant="outline" tone="neutral" />}>Test actions <ChevronDownIcon aria-hidden /></MenuTrigger>'}\n  <MenuContent${attributes(controls, values, ['side', 'align'])}>\n    <MenuSheetTitle>Customer care basics</MenuSheetTitle>\n    <MenuItem onClick={edit}>…</MenuItem>\n    <MenuItem onClick={duplicate}>…</MenuItem>${values.submenu ? '\n    <MenuSubmenu>\n      <MenuSubmenuTrigger>Assign to</MenuSubmenuTrigger>\n      <MenuSubmenuContent>…</MenuSubmenuContent>\n    </MenuSubmenu>' : ''}${values.choices ? '\n    <MenuSeparator />\n    <MenuCheckboxItem value="shuffle" defaultChecked>\n      <MenuCheckboxItemIndicator />\n      Shuffle the questions\n    </MenuCheckboxItem>\n    <MenuSeparator />\n    <MenuGroup>\n      <MenuGroupLabel>Result</MenuGroupLabel>\n      <MenuRadioGroup defaultValue="best">\n        <MenuRadioItem value="best">\n          <MenuRadioItemIndicator />\n          Best attempt\n        </MenuRadioItem>\n        …\n      </MenuRadioGroup>\n    </MenuGroup>' : ''}${values.danger ? `\n    <MenuSeparator />\n    <MenuItem tone="danger"${values.blocked ? ' disabled disabledReason="5 people have this role. Give them another one first."' : ''} onClick={remove}>…</MenuItem>` : ''}\n  </MenuContent>\n</Menu>`,
});
