import { datePickerStyles } from '@jobber-space/components/date-picker/styles';

import { attributes, boolean, variantsOf } from '../controls';
import { DateTimePickerDemo } from '../demos/date-time-picker-demo';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(datePickerStyles, ['size']),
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
  imports:
    'DateTimePicker, DateTimePickerCalendar, DateTimePickerClear, DateTimePickerContent, DateTimePickerError, DateTimePickerFooter, DateTimePickerGroup, DateTimePickerInput, DateTimePickerTime, DateTimePickerTrigger',
  controls,
  matrix: ['size'],
  render: ({ size, defaultTime, limited, clear }) => (
    <DateTimePickerDemo size={size} defaultTime={defaultTime} limited={limited} clear={clear} />
  ),
  code: (values) =>
    `<DateTimePicker value={at} onValueChange={setAt} locale={locale}${values.defaultTime ? ' defaultTime="09:00"' : ''}${values.limited ? ' min="2026-01-01" max="2026-12-31"' : ''}>\n  <DateTimePickerGroup${attributes(controls, values, ['size'])}>\n    <DateTimePickerInput aria-label="Opens at" />\n    <DateTimePickerTime aria-label="Time" />\n    <DateTimePickerTrigger />\n  </DateTimePickerGroup>\n  <DateTimePickerError />\n  <DateTimePickerContent>\n    <DateTimePickerCalendar${attributes(controls, values, ['size'])} labels={calendarLabels} />${values.clear ? '\n    <DateTimePickerFooter>\n      <DateTimePickerClear>Clear</DateTimePickerClear>\n    </DateTimePickerFooter>' : ''}\n  </DateTimePickerContent>\n</DateTimePicker>`,
});
