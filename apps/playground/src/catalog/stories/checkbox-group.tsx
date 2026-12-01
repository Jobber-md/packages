import { Checkbox, CheckboxIndicator } from '@jobber-space/components/checkbox';
import { CheckboxGroup } from '@jobber-space/components/checkbox-group';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { cn } from '@jobber-space/components/utils';

import { attributes, boolean } from '../controls';
import { defineStory } from '../story';

const controls = {
  parent: boolean(),
  disabled: boolean(),
};

const channels = [
  { value: 'email', label: 'Email' },
  { value: 'in-app', label: 'In-app' },
  { value: 'sms', label: 'SMS' },
];

const allValues = channels.map((channel) => channel.value);

/** The parent's label: it checks or unchecks every channel. */
const parentLabel = 'All channels';

export const checkboxGroupStory = defineStory({
  slug: 'checkbox-group',
  name: 'CheckboxGroup',
  category: 'inputs',
  about:
    'Checkboxes sharing a name and the list of checked values, with a parent to check them all',
  module: '@jobber-space/components/checkbox-group',
  imports: 'CheckboxGroup',
  controls,
  matrix: ['parent'],
  render: ({ parent, disabled }) => (
    <FieldSet className="w-60">
      <FieldLegend>Notifications</FieldLegend>
      <CheckboxGroup defaultValue={['email']} allValues={allValues} disabled={disabled}>
        {parent && (
          <label className="flex items-center gap-2 text-md text-neutral">
            <Checkbox parent>
              <CheckboxIndicator />
            </Checkbox>
            {parentLabel}
          </label>
        )}
        {channels.map((channel) => (
          <label
            key={channel.value}
            className={cn('flex items-center gap-2 text-md text-neutral', parent && 'ps-6')}
          >
            <Checkbox value={channel.value}>
              <CheckboxIndicator />
            </Checkbox>
            {channel.label}
          </label>
        ))}
      </CheckboxGroup>
    </FieldSet>
  ),
  code: (values) =>
    `<FieldSet>\n  <FieldLegend>Notifications</FieldLegend>\n  <CheckboxGroup defaultValue={['email']}${values.parent ? ' allValues={allValues}' : ''}${attributes(controls, values, ['disabled'])}>${values.parent ? '\n    <label>\n      <Checkbox parent>\n        <CheckboxIndicator />\n      </Checkbox>\n      All channels\n    </label>' : ''}\n    <label>\n      <Checkbox value="email">\n        <CheckboxIndicator />\n      </Checkbox>\n      Email\n    </label>\n    …\n  </CheckboxGroup>\n</FieldSet>`,
});
