import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look } from '../controls';
import { DatePickerDemo } from '../demos/date-picker-demo';
import { defineStory } from '../story';

const controls = {
  size: look(themeVariants['date-picker-group'].size),
  limited: boolean(),
  clear: boolean(true),
};

export const datePickerStory = defineStory({
  slug: 'date-picker',
  name: 'DatePicker',
  category: 'dates',
  about: 'A day typed (21.11.2026, 2026-11-21, 211126) or picked on a calendar; the value is ISO',
  module: '@jobber-space/components/date-picker',
  imports: 'DatePicker',
  controls,
  render: ({ size, limited, clear }) => (
    <DatePickerDemo size={given(size)} limited={limited} clear={clear} />
  ),
  code: (values) =>
    `<Field>\n  <FieldLabel>Due date</FieldLabel>\n  <DatePicker value={day} onValueChange={setDay}${attributes(controls, values, ['size'])}${values.clear ? ' clearable' : ''}${values.limited ? ' min="2026-01-01" max="2026-12-31"' : ''} />\n</Field>`,
});
