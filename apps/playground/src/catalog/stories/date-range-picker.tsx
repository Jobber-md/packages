import { datePickerStyles } from '@jobber-space/components/date-picker/styles';

import { attributes, boolean, options, variantsOf } from '../controls';
import { DateRangePickerDemo } from '../demos/date-range-picker-demo';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(datePickerStyles, ['size']),
  months: options(['2', '1']),
  presets: boolean(),
  clear: boolean(true),
};

export const dateRangePickerStory = defineStory({
  slug: 'date-range-picker',
  name: 'DateRangePicker',
  category: 'dates',
  about: 'A range of days typed in two fields or chosen with two clicks; ready periods beside it',
  module: '@jobber-space/components/date-range-picker',
  imports:
    'DateRangePicker, DateRangePickerCalendar, DateRangePickerClear, DateRangePickerContent, DateRangePickerDash, DateRangePickerError, DateRangePickerFooter, DateRangePickerGroup, DateRangePickerInput, DateRangePickerPreset, DateRangePickerPresets, DateRangePickerTrigger',
  controls,
  render: ({ size, months, presets, clear }) => (
    <DateRangePickerDemo size={size} months={Number(months)} presets={presets} clear={clear} />
  ),
  code: (values) => {
    if (!values.presets) {
      return `<Field>\n  <FieldLabel>Period</FieldLabel>\n  <DateRangePicker value={range} onValueChange={setRange} months={${values.months}}${attributes(controls, values, ['size'])}${values.clear ? ' clearable' : ''} />\n</Field>`;
    }

    const calendar = `<DateRangePickerCalendar${attributes(controls, values, ['size'])} labels={calendarLabels} />${values.clear ? '\n<DateRangePickerFooter>\n  <DateRangePickerClear>Clear</DateRangePickerClear>\n</DateRangePickerFooter>' : ''}`;

    const content = `<DateRangePickerContent className="flex max-sm:flex-col">\n  <DateRangePickerPresets aria-label="Periods">\n    <DateRangePickerPreset value={{ start: '2026-11-16', end: '2026-11-20' }}>Onboarding week</DateRangePickerPreset>\n    …\n  </DateRangePickerPresets>\n  <div>\n${calendar.replaceAll(/^/gm, '    ')}\n  </div>\n</DateRangePickerContent>`;

    return `<DateRangePicker value={range} onValueChange={setRange} locale={locale} months={${values.months}}>\n  <DateRangePickerGroup${attributes(controls, values, ['size'])}>\n    <DateRangePickerInput aria-label="From" />\n    <DateRangePickerDash />\n    <DateRangePickerInput end aria-label="To" />\n    <DateRangePickerTrigger />\n  </DateRangePickerGroup>\n  <DateRangePickerError />\n${content.replaceAll(/^/gm, '  ')}\n</DateRangePicker>`;
  },
});
