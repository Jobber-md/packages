'use client';

import { ArchiveIcon, ChevronDownIcon, CopyIcon, PencilIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '@jobber-space/components/menu';
import { toast } from '@jobber-space/components/toast';

export default function Actions() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" tone="neutral" />}>
        Test actions
        <ChevronDownIcon aria-hidden />
      </MenuTrigger>
      <MenuContent align="start">
        <MenuItem onClick={() => toast.success('Editing the test')}>
          <PencilIcon aria-hidden />
          Edit
        </MenuItem>
        <MenuItem onClick={() => toast.success('Test duplicated')}>
          <CopyIcon aria-hidden />
          Duplicate
        </MenuItem>
        <MenuItem onClick={() => toast.success('Test archived')}>
          <ArchiveIcon aria-hidden />
          Archive
        </MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger" onClick={() => toast.success('Test deleted')}>
          <Trash2Icon aria-hidden />
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
