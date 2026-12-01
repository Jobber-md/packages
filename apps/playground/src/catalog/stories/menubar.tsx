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
  MenuTrigger,
} from '@jobber-space/components/menu';
import { Menubar } from '@jobber-space/components/menubar';

import { attributes, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  orientation: options(['horizontal', 'vertical']),
};

export const menubarStory = defineStory({
  slug: 'menubar',
  name: 'Menubar',
  category: 'navigation',
  about:
    'A row of menus with one tab stop: the arrows move between the triggers and between open menus',
  module: '@jobber-space/components/menubar',
  imports: 'Menubar',
  controls,
  matrix: ['orientation'],
  render: ({ orientation }) => {
    const vertical = orientation === 'vertical';
    const placement = {
      side: vertical ? ('right' as const) : ('bottom' as const),
      align: 'start' as const,
    };
    const trigger = (
      <Button
        variant="ghost"
        tone="neutral"
        size="sm"
        className={vertical ? 'justify-start' : undefined}
      />
    );

    return (
      <Menubar orientation={orientation} aria-label="Test editor">
        <Menu>
          <MenuTrigger render={trigger}>Test</MenuTrigger>
          <MenuContent {...placement}>
            <MenuItem>New test</MenuItem>
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Export answers</MenuItem>
            <MenuSeparator />
            <MenuItem tone="danger">Archive</MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger render={trigger}>Questions</MenuTrigger>
          <MenuContent {...placement}>
            <MenuItem>Add a question</MenuItem>
            <MenuItem>Import from a file</MenuItem>
            <MenuItem disabled>Merge into one</MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger render={trigger}>View</MenuTrigger>
          <MenuContent {...placement}>
            <MenuCheckboxItem value="answers" defaultChecked>
              <MenuCheckboxItemIndicator />
              Show the right answers
            </MenuCheckboxItem>
            <MenuCheckboxItem value="points">
              <MenuCheckboxItemIndicator />
              Show the points
            </MenuCheckboxItem>
            <MenuSeparator />
            <MenuGroup>
              <MenuGroupLabel>Order</MenuGroupLabel>
              <MenuRadioGroup defaultValue="authored">
                <MenuRadioItem value="authored">
                  <MenuRadioItemIndicator />
                  As written
                </MenuRadioItem>
                <MenuRadioItem value="shuffled">
                  <MenuRadioItemIndicator />
                  Shuffled
                </MenuRadioItem>
              </MenuRadioGroup>
            </MenuGroup>
          </MenuContent>
        </Menu>
      </Menubar>
    );
  },
  code: (values) =>
    `<Menubar${attributes(controls, values, ['orientation'])} aria-label="Test editor">\n  <Menu>\n    <MenuTrigger render={<Button variant="ghost" tone="neutral" size="sm" />}>Test</MenuTrigger>\n    <MenuContent${values.orientation === 'vertical' ? ' side="right"' : ''} align="start">\n      <MenuItem>New test</MenuItem>\n      …\n    </MenuContent>\n  </Menu>\n  <Menu>…</Menu>\n</Menubar>`,
});
