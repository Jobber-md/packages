import { datePickerStyles } from '@jobber-space/components/date-picker/styles';

import { attributes, boolean, variantsOf } from '../controls';
import { DatePickerDemo } from '../demos/date-picker-demo';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(datePickerStyles, ['size']),
  limited: boolean(),
  clear: boolean(true),
};

export const datePickerStory = defineStory({
  slug: 'date-picker',
  name: 'DatePicker',
  category: 'dates',
  about: 'A day typed (21.11.2026, 2026-11-21, 211126) or picked on a calendar; the value is ISO',
  module: '@jobber-space/components/date-picker',
  imports:
    'DatePicker, DatePickerCalendar, DatePickerClear, DatePickerContent, DatePickerError, DatePickerFooter, DatePickerGroup, DatePickerInput, DatePickerTrigger',
  controls,
  matrix: ['size'],
  render: ({ size, limited, clear }) => (
    <DatePickerDemo size={size} limited={limited} clear={clear} />
  ),
  code: (values) =>
    `<DatePicker value={day} onValueChange={setDay} locale={locale}${values.limited ? ' min="2026-01-01" max="2026-12-31"' : ''}>\n  <DatePickerGroup${attributes(controls, values, ['size'])}>\n    <DatePickerInput aria-label="Due date" />\n    <DatePickerTrigger />\n  </DatePickerGroup>\n  <DatePickerError />\n  <DatePickerContent>\n    <DatePickerCalendar${attributes(controls, values, ['size'])} labels={calendarLabels} />${values.clear ? '\n    <DatePickerFooter>\n      <DatePickerClear>Clear</DatePickerClear>\n    </DatePickerFooter>' : ''}\n  </DatePickerContent>\n</DatePicker>`,
});
