import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from '@jobber-space/components/autocomplete';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look } from '../controls';
import { defineStory } from '../story';

const controls = {
  size: look(themeVariants['autocomplete-input'].size),
  trigger: boolean(),
  clear: boolean(true),
  disabled: boolean(),
};

const campaigns = [
  'Hotline, wave 3',
  'Retention calls',
  'Insurance renewals',
  'Banking support',
  'Telecom onboarding',
  'Winter sales push',
];

export const autocompleteStory = defineStory({
  slug: 'autocomplete',
  name: 'Autocomplete',
  category: 'inputs',
  about: 'A text field that suggests values as it is typed; the value is the text',
  module: '@jobber-space/components/autocomplete',
  imports:
    'Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList',
  controls,
  render: ({ size, trigger, clear, disabled }) => (
    <Field disabled={disabled} className="w-64">
      <FieldLabel>Campaign</FieldLabel>
      <Autocomplete items={campaigns} defaultValue="Retention calls" disabled={disabled}>
        <AutocompleteInput
          size={given(size)}
          placeholder="Type a campaign"
          showClear={clear}
          clearLabel="Clear campaign"
          showTrigger={trigger}
          triggerLabel="Show campaigns"
        />
        <AutocompleteContent>
          <AutocompleteEmpty>No campaign found</AutocompleteEmpty>
          <AutocompleteList>
            {campaigns.map((campaign) => (
              <AutocompleteItem key={campaign} value={campaign}>
                {campaign}
              </AutocompleteItem>
            ))}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    </Field>
  ),
  code: (values) =>
    `<Autocomplete items={campaigns} value={campaign} onValueChange={setCampaign}${values.disabled ? ' disabled' : ''}>\n  <AutocompleteInput${attributes(controls, values, ['size'])} placeholder="Type a campaign"${values.clear ? ' showClear clearLabel="Clear campaign"' : ''}${values.trigger ? ' showTrigger triggerLabel="Show campaigns"' : ''} />\n  <AutocompleteContent>\n    <AutocompleteEmpty>No campaign found</AutocompleteEmpty>\n    <AutocompleteList>\n      {campaigns.map((campaign) => (\n        <AutocompleteItem key={campaign} value={campaign}>{campaign}</AutocompleteItem>\n      ))}\n    </AutocompleteList>\n  </AutocompleteContent>\n</Autocomplete>`,
});
