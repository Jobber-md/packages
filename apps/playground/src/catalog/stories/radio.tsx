import { MailIcon, MessageSquareIcon, PhoneIcon } from 'lucide-react';

import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';

import { variants } from '#/variants';

import { attributes, boolean, look } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: look(variants.radio.variant),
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
  about: 'One choice in a RadioGroup: a dot beside its label, or a tile under an icon or a swatch',
  module: '@jobber-space/components/radio',
  imports: 'Radio',
  controls,
  compact: 'variant',
  render: ({ variant, disabled }) => (
    <RadioGroup
      aria-label="Channel"
      defaultValue="phone"
      className={variant === 'tile' ? 'flex-row gap-1.5' : 'flex-row gap-4'}
    >
      {channels.map((channel) =>
        variant === 'tile' ? (
          <label key={channel.value} data-tile="" title={channel.label}>
            <Radio value={channel.value} variant="tile" disabled={disabled} />
            <channel.icon aria-hidden />
            <span className="sr-only">{channel.label}</span>
          </label>
        ) : (
          <label key={channel.value} className="flex items-center gap-2 text-md text-neutral">
            <Radio value={channel.value} disabled={disabled} />
            {channel.label}
          </label>
        ),
      )}
    </RadioGroup>
  ),
  code: (values) =>
    values.variant === 'tile'
      ? `<RadioGroup aria-label="Channel" defaultValue="phone">\n  <label>\n    <Radio value="phone" variant="tile"${attributes(controls, values, ['disabled'])} />\n    <PhoneIcon aria-hidden />\n    <span className="sr-only">Phone</span>\n  </label>\n  …\n</RadioGroup>`
      : `<RadioGroup aria-label="Channel" defaultValue="phone">\n  <label>\n    <Radio value="phone"${attributes(controls, values, ['disabled'])} />\n    Phone\n  </label>\n  …\n</RadioGroup>`,
});
