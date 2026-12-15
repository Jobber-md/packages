'use client';

import { BoldIcon, ItalicIcon, LinkIcon, Redo2Icon, UnderlineIcon, Undo2Icon } from 'lucide-react';

import { Toggle } from '@jobber-space/components/toggle';
import { ToggleGroup } from '@jobber-space/components/toggle-group';
import { Toolbar, ToolbarButton, ToolbarSeparator } from '@jobber-space/components/toolbar';

const styles = [
  { value: 'bold', label: 'Bold', Icon: BoldIcon },
  { value: 'italic', label: 'Italic', Icon: ItalicIcon },
  { value: 'underline', label: 'Underline', Icon: UnderlineIcon },
];

export default function EditorToolbar() {
  return (
    <Toolbar aria-label="Formatting">
      <ToolbarButton aria-label="Undo">
        <Undo2Icon aria-hidden />
      </ToolbarButton>
      <ToolbarButton aria-label="Redo">
        <Redo2Icon aria-hidden />
      </ToolbarButton>
      <ToolbarSeparator />
      <ToggleGroup variant="separate" multiple aria-label="Text style">
        {styles.map(({ value, label, Icon }) => (
          <Toggle key={value} value={value} aria-label={label}>
            <Icon aria-hidden />
          </Toggle>
        ))}
      </ToggleGroup>
      <ToolbarSeparator />
      <ToolbarButton>
        <LinkIcon aria-hidden />
        Add a link
      </ToolbarButton>
    </Toolbar>
  );
}
