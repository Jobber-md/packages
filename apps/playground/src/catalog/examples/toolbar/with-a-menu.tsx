'use client';

import { ChevronDownIcon, FileTextIcon, ImageIcon, ListFilterIcon, TableIcon } from 'lucide-react';

import { Menu, MenuContent, MenuItem, MenuTrigger } from '@jobber-space/components/menu';
import { Toolbar, ToolbarButton, ToolbarSeparator } from '@jobber-space/components/toolbar';

export default function WithAMenu() {
  return (
    <Toolbar aria-label="Report">
      <ToolbarButton>
        <ListFilterIcon aria-hidden />
        Filter
      </ToolbarButton>
      <ToolbarSeparator />
      <Menu>
        {/* The trigger joins the toolbar through render, so the arrow keys reach it too. */}
        <ToolbarButton render={<MenuTrigger />}>
          Export
          <ChevronDownIcon aria-hidden />
        </ToolbarButton>
        <MenuContent>
          <MenuItem>
            <FileTextIcon aria-hidden />
            As PDF
          </MenuItem>
          <MenuItem>
            <TableIcon aria-hidden />
            As a spreadsheet
          </MenuItem>
          <MenuItem>
            <ImageIcon aria-hidden />
            As an image
          </MenuItem>
        </MenuContent>
      </Menu>
    </Toolbar>
  );
}
