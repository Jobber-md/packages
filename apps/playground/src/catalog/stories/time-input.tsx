import { dateInputStyles } from '@jobber-space/components/date-input/styles';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { TimeInput } from '@jobber-space/components/time-input';

import { attributes, boolean, options, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  hourCycle: options(['24', '12']),
  granularity: options(['minute', 'second']),
  // TimeInput's box is DateInput's.
  ...variantsOf(dateInputStyles, ['size']),
  filled: boolean(true),
  lunch: boolean(),
  disabled: boolean(),
};

const samples = { minute: '12:30', second: '12:30:15' } as const;

export const timeInputStory = defineStory({
  slug: 'time-input',
  name: 'TimeInput',
  category: 'dates',
  about: 'A time of day typed part by part, 24 h or with AM/PM; the value is 24-hour',
  module: '@jobber-space/components/time-input',
  imports: 'TimeInput',
  controls,
  compact: 'hourCycle',
  render: ({ hourCycle, granularity, size, filled, lunch, disabled }) => (
    <Field className="w-40">
      <FieldLabel>Opens at</FieldLabel>
      <TimeInput
        key={`${granularity}-${filled}`}
        hourCycle={hourCycle === '12' ? 12 : 24}
        granularity={granularity}
        size={size}
        disabled={disabled}
        {...(filled && { defaultValue: samples[granularity] })}
        {...(lunch && { min: '12:00', max: '14:00' })}
      />
    </Field>
  ),
  code: (values) =>
    `<Field>\n  <FieldLabel>Opens at</FieldLabel>\n  <TimeInput${values.hourCycle === '12' ? ' hourCycle={12}' : ''}${attributes(controls, values, ['granularity', 'size'])}${values.filled ? ` defaultValue="${samples[values.granularity]}"` : ''}${values.lunch ? ' min="12:00" max="14:00"' : ''}${attributes(controls, values, ['disabled'])} />\n</Field>`,
});
