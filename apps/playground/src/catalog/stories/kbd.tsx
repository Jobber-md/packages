import { Kbd, KbdGroup, KbdShortcut } from '@jobber-space/components/kbd';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  form: options(['key', 'group', 'shortcut']),
  sentence: boolean(),
};

const keys = {
  key: <Kbd>Esc</Kbd>,
  group: (
    <KbdGroup>
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  ),
  shortcut: <KbdShortcut shortcut="mod+k" />,
};

const code = {
  key: '<Kbd>Esc</Kbd>',
  group: '<KbdGroup>\n  <Kbd>⌘</Kbd>\n  <Kbd>K</Kbd>\n</KbdGroup>',
  shortcut: '<KbdShortcut shortcut="mod+k" />',
};

export const kbdStory = defineStory({
  slug: 'kbd',
  name: 'Kbd',
  category: 'actions',
  about: 'A key of a shortcut; KbdShortcut writes it as the person’s keyboard does (⌘K or Ctrl+K)',
  module: '@jobber-space/components/kbd',
  imports: 'Kbd, KbdGroup, KbdShortcut',
  controls,
  compact: true,
  matrix: ['form'],
  render: ({ form, sentence }) =>
    sentence ? (
      <p className="flex items-center gap-1.5 text-md text-neutral">
        Press {keys[form]} to {form === 'key' ? 'close' : 'search'}
      </p>
    ) : (
      keys[form]
    ),
  code: (values) => code[values.form],
});
