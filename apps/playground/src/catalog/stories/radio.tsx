import { MailIcon, MessageSquareIcon, PhoneIcon } from 'lucide-react';

import { Radio, RadioIndicator } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import { radioStyles } from '@jobber-space/components/radio/styles';

import { attributes, boolean, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(radioStyles, ['appearance']),
  disabled: boolean(),
};

const channels = [
  { value: 'phone', label: 'Phone', icon: PhoneIcon },
  { value: 'email', label: 'Email', icon: MailIcon },
  { value: 'chat', label: 'Chat', icon: MessageSquareIcon },
];

export const radioStory = defineStory({
  slug: 'radio',
  name: 'Radio',
  category: 'inputs',
  about:
    'One choice in a RadioGroup: a dot beside its label, or a tile holding an icon or a swatch',
  module: '@jobber-space/components/radio',
  imports: 'Radio, RadioIndicator',
  controls,
  compact: true,
  matrix: ['appearance', 'disabled'],
  render: ({ appearance, disabled }) => (
    <RadioGroup
      aria-label="Channel"
      defaultValue="phone"
      className={appearance === 'tile' ? 'flex-row gap-1.5' : 'flex-row gap-4'}
    >
      {channels.map((channel) =>
        appearance === 'tile' ? (
          <Radio
            key={channel.value}
            value={channel.value}
            appearance="tile"
            disabled={disabled}
            aria-label={channel.label}
            title={channel.label}
          >
            <channel.icon aria-hidden />
          </Radio>
        ) : (
          <label key={channel.value} className="flex items-center gap-2 text-md text-neutral">
            <Radio value={channel.value} disabled={disabled}>
              <RadioIndicator />
            </Radio>
            {channel.label}
          </label>
        ),
      )}
    </RadioGroup>
  ),
  code: (values) =>
    values.appearance === 'tile'
      ? `<RadioGroup aria-label="Channel" defaultValue="phone">\n  <Radio value="phone" appearance="tile"${attributes(controls, values, ['disabled'])} aria-label="Phone">\n    <PhoneIcon aria-hidden />\n  </Radio>\n  …\n</RadioGroup>`
      : `<RadioGroup aria-label="Channel" defaultValue="phone">\n  <label>\n    <Radio value="phone"${attributes(controls, values, ['disabled'])}>\n      <RadioIndicator />\n    </Radio>\n    Phone\n  </label>\n  …\n</RadioGroup>`,
});
