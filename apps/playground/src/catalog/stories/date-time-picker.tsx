import { dateTimePickerVariants } from '@jobber-space/components/date-time-picker';

import { attributes, boolean, options } from '../controls';
import { DateTimePickerDemo } from '../demos/date-time-picker-demo';
import { defineStory } from '../story';

const controls = {
  size: options(dateTimePickerVariants.size, 'md'),
  defaultTime: boolean(),
  limited: boolean(),
  clear: boolean(true),
};

export const dateTimePickerStory = defineStory({
  slug: 'date-time-picker',
  name: 'DateTimePicker',
  category: 'dates',
  about: 'A day and a time in one box, the day also on a calendar; the value is wall time',
  module: '@jobber-space/components/date-time-picker',
  imports: 'DateTimePicker',
  controls,
  render: ({ size, defaultTime, limited, clear }) => (
    <DateTimePickerDemo size={size} defaultTime={defaultTime} limited={limited} clear={clear} />
  ),
  code: (values) =>
    `<Field>\n  <FieldLabel>Opens at</FieldLabel>\n  <DateTimePicker value={at} onValueChange={setAt}${attributes(controls, values, ['size'])}${values.clear ? ' clearable' : ''}${values.defaultTime ? ' defaultTime="09:00"' : ''}${values.limited ? ' min="2026-01-01" max="2026-12-31"' : ''} />\n</Field>`,
});
