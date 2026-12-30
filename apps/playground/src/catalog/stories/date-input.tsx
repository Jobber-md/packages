import { DateInput } from '@jobber-space/components/date-input';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  granularity: options(['day', 'minute']),
  size: look(themeVariants['date-input'].size),
  filled: boolean(true),
  weekdays: boolean(),
  disabled: boolean(),
  readOnly: boolean(),
};

const samples = { day: '2026-11-02', minute: '2026-11-02T14:30' } as const;

export const dateInputStory = defineStory({
  slug: 'date-input',
  name: 'DateInput',
  category: 'dates',
  about: 'A date typed part by part in the page’s order; ↑ ↓ step a part, the value is ISO',
  module: '@jobber-space/components/date-input',
  imports: 'DateInput',
  controls,
  render: ({ granularity, size, filled, weekdays, disabled, readOnly }) => (
    <Field className="w-56">
      <FieldLabel>{granularity === 'day' ? 'Start date' : 'Departure'}</FieldLabel>
      <DateInput
        key={`${granularity}-${filled}`}
        granularity={granularity}
        size={given(size)}
        disabled={disabled}
        readOnly={readOnly}
        {...(filled && { defaultValue: samples[granularity] })}
        {...(weekdays && { unavailable: { weekday: [0, 6] } })}
      />
    </Field>
  ),
  code: (values) =>
    `<Field>\n  <FieldLabel>${values.granularity === 'day' ? 'Start date' : 'Departure'}</FieldLabel>\n  <DateInput${attributes(controls, values, ['granularity', 'size'])}${values.filled ? ` defaultValue="${samples[values.granularity]}"` : ''}${values.weekdays ? ' unavailable={{ weekday: [0, 6] }}' : ''}${attributes(controls, values, ['disabled', 'readOnly'])} />\n</Field>`,
});
