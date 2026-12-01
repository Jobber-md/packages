import { BoldIcon, BracesIcon, ItalicIcon, ListOrderedIcon } from 'lucide-react';

import { Toggle } from '@jobber-space/components/toggle';
import {
  Toolbar,
  ToolbarButton,
  ToolbarLink,
  ToolbarSeparator,
} from '@jobber-space/components/toolbar';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  orientation: options(['horizontal', 'vertical']),
  toggles: boolean(true),
  link: boolean(true),
};

export const toolbarStory = defineStory({
  slug: 'toolbar',
  name: 'Toolbar',
  category: 'actions',
  about: 'A row of controls with one tab stop: the arrow keys move between them',
  module: '@jobber-space/components/toolbar',
  imports: 'Toolbar, ToolbarButton, ToolbarLink, ToolbarSeparator',
  controls,
  matrix: ['orientation'],
  render: ({ orientation, toggles, link }) => (
    <Toolbar aria-label="Script editor" orientation={orientation}>
      {toggles && (
        <>
          <Toggle aria-label="Bold">
            <BoldIcon aria-hidden />
          </Toggle>
          <Toggle aria-label="Italic">
            <ItalicIcon aria-hidden />
          </Toggle>
          <ToolbarSeparator />
        </>
      )}
      <ToolbarButton>
        <ListOrderedIcon aria-hidden />
        Add a step
      </ToolbarButton>
      <ToolbarButton>
        <BracesIcon aria-hidden />
        Insert a field
      </ToolbarButton>
      {link && (
        <>
          <ToolbarSeparator />
          <ToolbarLink href="#top">Script guide</ToolbarLink>
        </>
      )}
    </Toolbar>
  ),
  code: (values) =>
    `<Toolbar aria-label="Script editor"${attributes(controls, values, ['orientation'])}>\n${values.toggles ? '  <Toggle aria-label="Bold">\n    <BoldIcon aria-hidden />\n  </Toggle>\n  <Toggle aria-label="Italic">\n    <ItalicIcon aria-hidden />\n  </Toggle>\n  <ToolbarSeparator />\n' : ''}  <ToolbarButton>\n    <ListOrderedIcon aria-hidden />\n    Add a step\n  </ToolbarButton>\n  <ToolbarButton>\n    <BracesIcon aria-hidden />\n    Insert a field\n  </ToolbarButton>${values.link ? '\n  <ToolbarSeparator />\n  <ToolbarLink href="/guide">Script guide</ToolbarLink>' : ''}\n</Toolbar>`,
});
