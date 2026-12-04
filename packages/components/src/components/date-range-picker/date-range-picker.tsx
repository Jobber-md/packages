'use client';

import * as Sdk from '@ui-sdk/react/date-picker';
import { CheckIcon } from 'lucide-react';
import { useMemo } from 'react';
import type { ComponentProps, ReactNode } from 'react';

import { formatDate } from '#/components/date-picker/date-picker.js';
import { datePickerStyles } from '#/components/date-picker/date-picker.styles.js';
import {
  chooseDatesLabel,
  PickerCalendar,
  PickerClear,
  PickerContent,
  PickerDash,
  PickerError,
  PickerFooter,
  PickerGroup,
  PickerInput,
  PickerRoot,
  PickerTrigger,
  usePicker,
} from '#/components/date-picker/picker.js';
import type {
  PickerCalendarProps,
  PickerContentProps,
  PickerGroupProps,
  PickerInputProps,
  PickerLayoutProps,
  PickerOptions,
  PickerTriggerProps,
  PickerValueDetails,
} from '#/components/date-picker/picker.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';

const styles = datePickerStyles();

/** A closed range of days, both ends included, as ISO dates: `'2026-11-01'`. */
export interface DateRange {
  start: string;
  end: string;
}

export interface DateRangePickerProps extends PickerOptions, PickerLayoutProps {
  /** The chosen range; `null` for none. Leave unset for an uncontrolled picker. */
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** With why it changed: both ends pressed, typed (`input-commit`), a preset, cleared… */
  onValueChange?: ((value: DateRange | null, details: PickerValueDetails) => void) | undefined;
  /** The first month shown on opening; else the start's, else today's. */
  defaultMonth?: string | undefined;
  /**
   * The language of the format to type and of the calendar (`en-GB`, `de`): its order of day
   * and month and its first day of the week. The LocaleProvider's by default, else the page's `lang`.
   */
  locale?: string | undefined;
  children?: ReactNode;
}

/**
 * A range of days, typed in two fields or chosen with two clicks in a calendar that opens
 * from the button at their end, on ui-sdk's DatePicker in range mode. Without children it
 * draws all of it: the box (`size`; the end's field named "End date"), why a typed date is
 * refused under it, the calendar (`calendarLabels`) and, with `clearable`, a Clear:
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Period</FieldLabel>
 *   <DateRangePicker value={range} onValueChange={setRange} months={2} />
 * </Field>
 * ```
 *
 * Children replace that layout, for presets or names of one's own:
 *
 * ```tsx
 * <DateRangePicker value={range} onValueChange={setRange} locale={locale} months={2}>
 *   <DateRangePickerGroup>
 *     <DateRangePickerInput aria-label="From" />
 *     <DateRangePickerDash />
 *     <DateRangePickerInput end aria-label="To" />
 *     <DateRangePickerTrigger />
 *   </DateRangePickerGroup>
 *   <DateRangePickerError />
 *   <DateRangePickerContent>
 *     <DateRangePickerCalendar labels={calendarLabels} />
 *   </DateRangePickerContent>
 * </DateRangePicker>
 * ```
 *
 * Each field takes its date as DatePicker's does, on Enter or blur; an end before the
 * start is refused too. The first click marks the start, the second the end (either
 * order) and closes the popup; between them the calendar previews the range under the
 * pointer, and Escape drops the start. The value changes only once both ends are set, so
 * it is always a whole range; emptying a field empties it. The calendar's options (`min`,
 * `max`, `months`, `minDays`, `maxDays`) go on the root. In a plain form, `startName` and
 * `endName` submit each end (or `name` both), `required` holds an empty submit.
 */
export function DateRangePicker({
  value,
  defaultValue,
  onValueChange,
  size,
  calendarLabels,
  clearable,
  clearText,
  children,
  ...props
}: DateRangePickerProps) {
  // The same `[start, end]` while the ends stay: callers pass a new object each render.
  const range = useRangeValue(value);
  const initial = useRangeValue(defaultValue);

  return (
    <PickerRoot
      mode="range"
      value={range}
      defaultValue={initial}
      onValueChange={(next, details) =>
        onValueChange?.(Array.isArray(next) ? { start: next[0], end: next[1] } : null, details)
      }
      {...props}
    >
      {children ?? (
        <>
          <DateRangePickerGroup size={size}>
            <DateRangePickerInput />
            <DateRangePickerDash />
            <DateRangePickerInput end />
            <DateRangePickerTrigger />
          </DateRangePickerGroup>
          <DateRangePickerError />
          <DateRangePickerContent>
            <DateRangePickerCalendar labels={calendarLabels} />
            {clearable ? (
              <DateRangePickerFooter>
                <DateRangePickerClear>{clearText}</DateRangePickerClear>
              </DateRangePickerFooter>
            ) : null}
          </DateRangePickerContent>
        </>
      )}
    </PickerRoot>
  );
}

function useRangeValue(value: DateRange | null | undefined): [string, string] | null | undefined {
  const given = value !== undefined;
  const start = value?.start;
  const end = value?.end;

  return useMemo(
    () => (given ? (start && end ? [start, end] : null) : undefined),
    [given, start, end],
  );
}

/** The picker's range as the trigger shows it, or `null`. */
function useShownRange() {
  const { value, locale } = usePicker();

  return formatDateRange(Array.isArray(value) ? { start: value[0], end: value[1] } : null, locale);
}

export type DateRangePickerGroupProps = PickerGroupProps;

/** The field's box: the two text fields, the dash between and the calendar button. */
export function DateRangePickerGroup(props: DateRangePickerGroupProps) {
  return <PickerGroup dataSlot="date-range-picker-group" {...props} />;
}

export type DateRangePickerInputProps = PickerInputProps & {
  /** The range's end; without it, the start. */
  end?: boolean;
};

/**
 * A text field of the range: the start, or with `end` the end. Each takes its own name
 * (`aria-label`), as wide as a date: the two share the box.
 */
export function DateRangePickerInput({ className, ...props }: DateRangePickerInputProps) {
  // The end's field has no label of its own: the Field's names the start. "End date" unless
  // the caller names it.
  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined;

  return (
    <PickerInput
      {...(props.end && !named ? { 'aria-label': 'End date' } : {})}
      className={mergeClass('w-[calc(10ch+1rem)] flex-none', className)}
      {...props}
    />
  );
}

/** The dash between the start's field and the end's. */
export function DateRangePickerDash(props: ComponentProps<'span'>) {
  return <PickerDash {...props} />;
}

export type DateRangePickerTriggerProps = PickerTriggerProps;

/** The calendar button at the box's end, named "Choose dates, 30 oct. – 5 nov. 2026". */
export function DateRangePickerTrigger(props: DateRangePickerTriggerProps) {
  return <PickerTrigger label={chooseDatesLabel(useShownRange())} {...props} />;
}

/** Why a typed date is refused, under the box. */
export function DateRangePickerError(props: Omit<ComponentProps<'p'>, 'children'>) {
  return <PickerError dataSlot="date-range-picker-error" {...props} />;
}

/** The popup under the box; placement props (`align`, `side`) and `className` go to it. */
export function DateRangePickerContent(props: PickerContentProps) {
  return <PickerContent label="Choose dates" {...props} />;
}

export type DateRangePickerCalendarProps = PickerCalendarProps;

/** The calendar of the popup: two clicks choose a range and close it. */
export function DateRangePickerCalendar(props: DateRangePickerCalendarProps) {
  return <PickerCalendar dataSlot="date-range-picker-calendar" {...props} />;
}

/**
 * Ready periods beside the calendar ("Last 7 days", "This month"), one click each:
 *
 *   <DateRangePickerContent className="flex max-sm:flex-col">
 *     <DateRangePickerPresets aria-label="Presets">
 *       <DateRangePickerPreset value={week}>Last 7 days</DateRangePickerPreset>
 *       <DateRangePickerPresetSeparator />
 *       …
 *     </DateRangePickerPresets>
 *     <div>
 *       <DateRangePickerCalendar labels={calendarLabels} />
 *       <DateRangePickerFooter>…</DateRangePickerFooter>
 *     </div>
 *   </DateRangePickerContent>
 */
export function DateRangePickerPresets({ className, ...props }: ComponentProps<'fieldset'>) {
  return (
    <fieldset
      data-slot="date-range-picker-presets"
      className={cn(styles.presets(), className)}
      {...props}
    />
  );
}

export interface DateRangePickerPresetProps extends Loose<
  Omit<ComponentProps<typeof Sdk.DatePickerPreset>, 'value' | 'children'>
> {
  /** The period it picks. */
  value: DateRange;
  children?: ReactNode;
}

/**
 * One ready period: picks `value` and closes, like the calendar's second click. The one
 * equal to the chosen range is marked with a tick and announced as pressed (ui-sdk's
 * `aria-pressed`, `data-selected`).
 */
export function DateRangePickerPreset({
  value,
  className,
  children,
  ...props
}: DateRangePickerPresetProps) {
  const range = useMemo((): [string, string] => [value.start, value.end], [value.start, value.end]);

  return (
    <Sdk.DatePickerPreset
      {...defined(props)}
      value={range}
      className={mergeClass(styles.preset(), className)}
    >
      {(state) => (
        <>
          <span className="truncate">{children}</span>
          {state.selected ? <CheckIcon aria-hidden /> : null}
        </>
      )}
    </Sdk.DatePickerPreset>
  );
}

/** A line between groups of presets (days, months, one's own). */
export function DateRangePickerPresetSeparator({ className, ...props }: ComponentProps<'hr'>) {
  return (
    <hr
      data-slot="date-range-picker-preset-separator"
      className={cn(styles.separator(), className)}
      {...props}
    />
  );
}

/** A row under the calendar for the clear button and the like. */
export function DateRangePickerFooter(props: ComponentProps<'div'>) {
  return <PickerFooter dataSlot="date-range-picker-footer" {...props} />;
}

/** Empties the picker and closes it; its text as children. */
export function DateRangePickerClear(props: ComponentProps<typeof PickerClear>) {
  return <PickerClear {...props} />;
}

/** `30 Oct 2026 – 5 Nov 2026`; one day when both ends are the same; `null` for none. */
export function formatDateRange(value: DateRange | null, locale: string): string | null {
  if (!value) {
    return null;
  }

  const start = formatDate(value.start, locale);

  return value.start === value.end ? start : `${start} – ${formatDate(value.end, locale)}`;
}
