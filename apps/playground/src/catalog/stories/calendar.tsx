import { calendarStyles } from '@jobber-space/components/calendar/styles';

import { attributes, boolean, options, variantsOf } from '../controls';
import { CalendarDemo } from '../demos/calendar-demo';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(calendarStyles, ['size']),
  mode: options(['single', 'range']),
  months: options(['1', '2']),
  caption: options(['selects', 'label']),
  weekends: boolean(),
};

export const calendarStory = defineStory({
  slug: 'calendar',
  name: 'Calendar',
  category: 'dates',
  about: 'A month grid to pick a day or a range on; values are ISO dates',
  module: '@jobber-space/components/calendar',
  imports: 'Calendar',
  controls,
  matrix: ['size'],
  render: ({ size, mode, months, caption, weekends }) => (
    <CalendarDemo
      key={mode}
      size={size}
      mode={mode}
      months={Number(months)}
      caption={caption}
      weekends={weekends}
    />
  ),
  code: (values) =>
    `<Calendar\n  locale={locale}\n  labels={calendarLabels}${attributes(controls, values, ['size', 'mode']).replaceAll(' ', '\n  ')}${values.months === '1' ? '' : `\n  months={${values.months}}`}${attributes(controls, values, ['caption']).replaceAll(' ', '\n  ')}\n  value={value}\n  onValueChange={setValue}${values.weekends ? '\n  unavailable={{ weekday: [0, 6] }}' : ''}\n/>`,
});
