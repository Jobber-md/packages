import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteInputGroup,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteTrigger,
} from '@jobber-space/components/autocomplete';
import { autocompleteStyles } from '@jobber-space/components/autocomplete/styles';
import { Field, FieldLabel } from '@jobber-space/components/field';

import { attributes, boolean, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(autocompleteStyles, ['size']),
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
    'Autocomplete, AutocompleteClear, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteInputGroup, AutocompleteItem, AutocompleteList, AutocompleteTrigger',
  controls,
  render: ({ size, trigger, clear, disabled }) => (
    <Field disabled={disabled} className="w-64">
      <FieldLabel>Campaign</FieldLabel>
      <Autocomplete items={campaigns} defaultValue="Retention calls" disabled={disabled}>
        <AutocompleteInputGroup>
          <AutocompleteInput size={size} placeholder="Type a campaign" />
          {clear && <AutocompleteClear aria-label="Clear campaign" />}
          {trigger && <AutocompleteTrigger aria-label="Show campaigns" />}
        </AutocompleteInputGroup>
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
    `<Autocomplete items={campaigns} value={campaign} onValueChange={setCampaign}${values.disabled ? ' disabled' : ''}>\n  <AutocompleteInputGroup>\n    <AutocompleteInput${attributes(controls, values, ['size'])} placeholder="Type a campaign" />${values.clear ? '\n    <AutocompleteClear aria-label="Clear campaign" />' : ''}${values.trigger ? '\n    <AutocompleteTrigger aria-label="Show campaigns" />' : ''}\n  </AutocompleteInputGroup>\n  <AutocompleteContent>\n    <AutocompleteEmpty>No campaign found</AutocompleteEmpty>\n    <AutocompleteList>\n      {campaigns.map((campaign) => (\n        <AutocompleteItem key={campaign} value={campaign}>{campaign}</AutocompleteItem>\n      ))}\n    </AutocompleteList>\n  </AutocompleteContent>\n</Autocomplete>`,
});
