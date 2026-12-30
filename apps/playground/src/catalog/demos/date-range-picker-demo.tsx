'use client';

import { Fragment, useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { CalendarMonths } from '@jobber-space/components/calendar';
import {
  DatePickerClear,
  DatePickerContent,
  DatePickerError,
  DatePickerFooter,
  DatePickerGroup,
  DatePickerInput,
  DatePickerTrigger,
} from '@jobber-space/components/date-picker';
import type { DatePickerSize } from '@jobber-space/components/date-picker';
import {
  DateRangePicker,
  DateRangePickerApply,
  DateRangePickerCancel,
  DateRangePickerDash,
  DateRangePickerDraft,
  DateRangePickerPreset,
  DateRangePickerPresets,
  DateRangePickerPresetSeparator,
} from '@jobber-space/components/date-range-picker';
import type {
  DateRange,
  DateRangeCommit,
  OpenDateRange,
} from '@jobber-space/components/date-range-picker';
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
 * A range picker with its value shown under it, and how many times it changed (a report
 * would reload as often): as it draws itself in a Field, as a button in a bar of filters,
 * or with the presets beside the calendar, a layout of its own.
 */
export function DateRangePickerDemo({
  size,
  trigger,
  months,
  commit: given,
  openEnd,
  presets: withPresets,
  clear,
}: {
  size: DatePickerSize | undefined;
  trigger: 'fields' | 'button';
  months: number;
  commit: DateRangeCommit | undefined;
  openEnd: boolean;
  presets: boolean;
  clear: boolean;
}) {
  // The layout of its own below has the fields, which commit on the second click by default.
  const commit = given ?? 'select';
  const [range, setRange] = useState<DateRange | OpenDateRange | null>(null);
  const [changes, setChanges] = useState(0);

  const change = (next: DateRange | OpenDateRange | null) => {
    setRange(next);
    setChanges((count) => count + 1);
  };

  const calendar = (
    <>
      {/* The calendar's own scale stops at lg: an xl field takes the largest one. */}
      <CalendarMonths months={months} size={size === 'xl' ? 'lg' : size} labels={calendarLabels} />
      {(clear || commit === 'apply') && (
        <DatePickerFooter>
          {commit === 'apply' && <DateRangePickerDraft />}
          {clear && <DatePickerClear>Clear</DatePickerClear>}
          {commit === 'apply' && (
            <>
              <DateRangePickerCancel />
              <DateRangePickerApply />
            </>
          )}
        </DatePickerFooter>
      )}
    </>
  );

  const shown = (
    <code className="text-xs text-neutral-muted">
      {range ? `${range.start ?? '…'}/${range.end ?? '…'}` : 'null'} · {changes}{' '}
      {changes === 1 ? 'change' : 'changes'}
    </code>
  );

  if (trigger === 'button') {
    return (
      <div className="flex w-full max-w-xl flex-col gap-1.5">
        <div className="flex flex-wrap gap-2">
          <DateRangePicker
            trigger="button"
            value={range}
            onValueChange={change}
            locale={playgroundLocale}
            months={months}
            commit={given}
            openEnd={openEnd}
            size={size}
            clearable={clear}
            {...(withPresets ? { presets } : {})}
          />
          <Button variant="outline" tone="neutral" size={size}>
            Status: Any
          </Button>
          <Button variant="outline" tone="neutral" size={size}>
            Owner: Anyone
          </Button>
        </div>
        {shown}
      </div>
    );
  }

  if (!withPresets) {
    return (
      <div className="flex w-72 flex-col gap-1.5">
        <Field>
          <FieldLabel>Period</FieldLabel>
          <DateRangePicker
            value={range}
            onValueChange={change}
            locale={playgroundLocale}
            months={months}
            commit={given}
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
        onValueChange={change}
        locale={playgroundLocale}
        months={months}
        commit={commit}
      >
        <DatePickerGroup size={size}>
          <DatePickerInput aria-label="From" />
          <DateRangePickerDash />
          <DatePickerInput end aria-label="To" />
          <DatePickerTrigger />
        </DatePickerGroup>
        <DatePickerError />
        <DatePickerContent className="flex max-sm:flex-col">
          <DateRangePickerPresets aria-label="Periods">
            {presets.map((preset, index) => (
              <Fragment key={preset.label}>
                {index === 2 && <DateRangePickerPresetSeparator />}
                <DateRangePickerPreset value={preset.value}>{preset.label}</DateRangePickerPreset>
              </Fragment>
            ))}
          </DateRangePickerPresets>
          <div>{calendar}</div>
        </DatePickerContent>
      </DateRangePicker>
      {shown}
    </div>
  );
}
