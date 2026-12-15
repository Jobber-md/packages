'use client';

import { CopyIcon, EllipsisIcon, PencilIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSheetTitle,
  MenuTrigger,
} from '@jobber-space/components/menu';
import { toast } from '@jobber-space/components/toast';

const roles = [
  { id: 'trainer', name: 'Trainer', people: 5 },
  { id: 'team-lead', name: 'Team lead', people: 2 },
  { id: 'guest', name: 'Guest', people: 0 },
];

export default function RowActions() {
  return (
    <ul className="flex w-full max-w-sm flex-col">
      {roles.map((role) => (
        <li
          key={role.id}
          className="flex items-center justify-between gap-3 border-t border-neutral py-2 first:border-t-0"
        >
          <div className="flex flex-col">
            <span className="text-md text-neutral">{role.name}</span>
            <span className="text-sm text-neutral-muted">
              {role.people === 1 ? '1 person' : `${role.people} people`}
            </span>
          </div>
          {/* A bottom sheet on a phone, a menu under the button elsewhere. */}
          <Menu presentation="auto">
            <MenuTrigger
              render={
                <Button
                  variant="ghost"
                  tone="neutral"
                  size="sm"
                  aria-label={`Actions for ${role.name}`}
                />
              }
            >
              <EllipsisIcon aria-hidden />
            </MenuTrigger>
            <MenuContent side="bottom" align="end">
              <MenuSheetTitle>{role.name}</MenuSheetTitle>
              <MenuItem onClick={() => toast.success(`Editing ${role.name}`)}>
                <PencilIcon aria-hidden />
                Edit
              </MenuItem>
              <MenuItem onClick={() => toast.success(`${role.name} duplicated`)}>
                <CopyIcon aria-hidden />
                Duplicate
              </MenuItem>
              <MenuSeparator />
              <MenuItem
                tone="danger"
                disabled={role.people > 0}
                disabledReason="People have this role. Give them another one first."
                onClick={() => toast.success(`${role.name} deleted`)}
              >
                <Trash2Icon aria-hidden />
                Delete
              </MenuItem>
            </MenuContent>
          </Menu>
        </li>
      ))}
    </ul>
  );
}
