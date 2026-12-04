'use client';

import { Fragment, useState } from 'react';

import {
  DateRangePicker,
  DateRangePickerCalendar,
  DateRangePickerClear,
  DateRangePickerContent,
  DateRangePickerDash,
  DateRangePickerError,
  DateRangePickerFooter,
  DateRangePickerGroup,
  DateRangePickerInput,
  DateRangePickerPreset,
  DateRangePickerPresets,
  DateRangePickerPresetSeparator,
  DateRangePickerTrigger,
} from '@jobber-space/components/date-range-picker';
import type { DateRange } from '@jobber-space/components/date-range-picker';
import { Field, FieldLabel } from '@jobber-space/components/field';

import { playgroundLocale } from '#/lib/locale';

import { calendarLabels } from './date-picker-demo';

/** Fixed periods, not "the last 7 days": a prerender doesn't read the clock. */
const presets: { label: string; value: DateRange }[] = [
  { label: 'Onboarding week', value: { start: '2026-11-16', end: '2026-11-20' } },
  { label: 'Wave 3 training', value: { start: '2026-11-09', end: '2026-11-27' } },
  { label: 'November 2026', value: { start: '2026-11-01', end: '2026-11-30' } },
];

/**
 * A range picker with its value shown under it: as it draws itself in a Field, or with the
 * presets beside the calendar, a layout of its own.
 */
export function DateRangePickerDemo({
  size,
  months,
  presets: withPresets,
  clear,
}: {
  size: 'sm' | 'md' | 'lg';
  months: number;
  presets: boolean;
  clear: boolean;
}) {
  const [range, setRange] = useState<DateRange | null>(null);

  const calendar = (
    <>
      <DateRangePickerCalendar size={size} labels={calendarLabels} />
      {clear && (
        <DateRangePickerFooter>
          <DateRangePickerClear>Clear</DateRangePickerClear>
        </DateRangePickerFooter>
      )}
    </>
  );

  const shown = (
    <code className="text-xs text-neutral-muted">
      {range ? `${range.start}/${range.end}` : 'null'}
    </code>
  );

  if (!withPresets) {
    return (
      <div className="flex w-72 flex-col gap-1.5">
        <Field>
          <FieldLabel>Period</FieldLabel>
          <DateRangePicker
            value={range}
            onValueChange={setRange}
            locale={playgroundLocale}
            months={months}
            size={size}
            clearable={clear}
          />
        </Field>
        {shown}
      </div>
    );
  }

  return (
    <div className="flex w-72 flex-col gap-1.5">
      <DateRangePicker
        value={range}
        onValueChange={setRange}
        locale={playgroundLocale}
        months={months}
      >
        <DateRangePickerGroup size={size}>
          <DateRangePickerInput aria-label="From" />
          <DateRangePickerDash />
          <DateRangePickerInput end aria-label="To" />
          <DateRangePickerTrigger />
        </DateRangePickerGroup>
        <DateRangePickerError />
        <DateRangePickerContent className="flex max-sm:flex-col">
          <DateRangePickerPresets aria-label="Periods">
            {presets.map((preset, index) => (
              <Fragment key={preset.label}>
                {index === 2 && <DateRangePickerPresetSeparator />}
                <DateRangePickerPreset value={preset.value}>{preset.label}</DateRangePickerPreset>
              </Fragment>
            ))}
          </DateRangePickerPresets>
          <div>{calendar}</div>
        </DateRangePickerContent>
      </DateRangePicker>
      {shown}
    </div>
  );
}
