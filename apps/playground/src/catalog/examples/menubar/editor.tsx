'use client';

import { useState } from 'react';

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
import { Textarea } from '@jobber-space/components/textarea';

const draft =
  'Dear Ana,\n\nThank you for your order. Your parcel left our warehouse this morning and should reach you by Friday.\n\nKind regards,\nThe shop';

// Every trigger looks the same: a quiet button in the bar.
const trigger = <Button variant="ghost" tone="neutral" size="sm" />;

export default function Editor() {
  const [text, setText] = useState(draft);
  const [wrap, setWrap] = useState(true);
  const [size, setSize] = useState('md');

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <Menubar aria-label="Letter editor">
        <Menu>
          <MenuTrigger render={trigger}>File</MenuTrigger>
          <MenuContent align="start">
            <MenuItem onClick={() => setText(draft)}>Revert to the draft</MenuItem>
            <MenuSeparator />
            <MenuItem tone="danger" onClick={() => setText('')}>
              Clear the letter
            </MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger render={trigger}>Insert</MenuTrigger>
          <MenuContent align="start">
            <MenuItem onClick={() => setText((current) => `${current}\n\nOrder number: 10482`)}>
              Order number
            </MenuItem>
            <MenuItem
              onClick={() => setText((current) => `${current}\n\nTrack it at example.com/track`)}
            >
              Tracking link
            </MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger render={trigger}>View</MenuTrigger>
          <MenuContent align="start">
            <MenuCheckboxItem value="wrap" checked={wrap} onCheckedChange={setWrap}>
              <MenuCheckboxItemIndicator />
              Wrap long lines
            </MenuCheckboxItem>
            <MenuSeparator />
            <MenuGroup>
              <MenuGroupLabel>Text size</MenuGroupLabel>
              <MenuRadioGroup value={size} onValueChange={setSize}>
                <MenuRadioItem value="sm">
                  <MenuRadioItemIndicator />
                  Small
                </MenuRadioItem>
                <MenuRadioItem value="md">
                  <MenuRadioItemIndicator />
                  Medium
                </MenuRadioItem>
              </MenuRadioGroup>
            </MenuGroup>
          </MenuContent>
        </Menu>
      </Menubar>
      <Textarea
        aria-label="Letter"
        value={text}
        onValueChange={setText}
        wrap={wrap ? 'soft' : 'off'}
        className={size === 'sm' ? 'text-sm' : 'text-md'}
      />
    </div>
  );
}
