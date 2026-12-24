'use client';

import type { ChangeDetails } from '@ui-sdk/core';
import * as HeadlessButton from '@ui-sdk/react/button';
import * as Headless from '@ui-sdk/react/date-picker';
import { mergeProps, usePart, usePrimitive } from '@ui-sdk/react/primitive';
import { useMemo, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';

import { CalendarMonths } from '#/components/calendar/calendar.js';
import type { DatePickerSize } from '#/components/date-picker/date-picker-variants.js';
import {
  DatePickerClear,
  DatePickerContent,
  DatePickerError,
  DatePickerFooter,
  DatePickerGroup,
  DatePickerInput,
  DatePickerTrigger,
  PickerRoot,
} from '#/components/date-picker/date-picker.js';
import type {
  DatePickerValueDetails,
  PickerLayoutProps,
  PickerOptions,
} from '#/components/date-picker/date-picker.js';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '#/components/segmented-control/segmented-control.js';
import { formatDate } from '#/date/date.js';
import { useLocale } from '#/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';

import type { DateRangeBound, DateRangeCommit, DateRangeEnds } from './date-range-picker-value.js';
import { dateRangePicker } from './date-range-picker.primitive.js';
import type { OpenRangeText } from './date-range-picker.primitive.js';

/** A closed range of days, both ends included, as ISO dates: `'2026-11-01'`. */
export interface DateRange {
  start: string;
  end: string;
}

export type { DateRangeCommit } from './date-range-picker-value.js';

/** A named period: "Last 7 days", "November 2026". */
export interface DateRangePreset {
  label: string;
  value: DateRange;
}

/**
 * Why the range changed, as ui-sdk's DatePicker says it (a day pressed, a date typed, a
 * preset, Clear…), or `apply-press`: Apply made the draft the value.
 */
export type DateRangePickerValueDetails = DatePickerValueDetails | ChangeDetails<'apply-press'>;

/**
 * A range with one end open, as a filter allows: from a day on (`end: null`), or up to a
 * day (`start: null`). A picker gives one only with `openEnd`.
 */
export type OpenDateRange = { start: string; end: null } | { start: null; end: string };

export type { DateRangeBound } from './date-range-picker-value.js';

/** The names of the switch over the calendar with `openEnd`: English by default. */
export interface DateRangeBoundLabels {
  /** The switch's own name, for a screen reader: "Range". */
  group: string;
  /** Both ends: "Between". */
  between: string;
  /** From a day on: "From". */
  from: string;
  /** Up to a day: "Until". */
  until: string;
}

export type { OpenRangeText } from './date-range-picker.primitive.js';

export interface DateRangePickerProps<Value extends DateRange | OpenDateRange = DateRange>
  extends PickerOptions, PickerLayoutProps {
  /** The chosen range; `null` for none. Leave unset for an uncontrolled picker. */
  value?: Value | null;
  defaultValue?: Value | null;
  /**
   * With why it changed: both ends pressed, typed (`input-commit`), a preset, cleared, or
   * Apply pressed (`apply-press`). `details.cancel()` on Apply keeps the draft in the popup.
   */
  onValueChange?: ((value: Value | null, details: DateRangePickerValueDetails) => void) | undefined;
  /**
   * Lets a range leave an end open: a switch over the calendar picks both ends ("Between"),
   * or one day from which on ("From") or up to which ("Until"), and the value may be an
   * `OpenDateRange`. Its type says so: `value`, `defaultValue` or `onValueChange` must take
   * `DateRange | OpenDateRange`. For the button trigger and layouts without the fields: two
   * fields show both ends, so the layout with them draws no switch.
   */
  openEnd?: (OpenDateRange extends Value ? boolean : false) | undefined;
  /** The names of the switch with `openEnd`: English unless given, each the app's own in another language. */
  boundLabels?: Partial<DateRangeBoundLabels> | undefined;
  /**
   * A range with an open end as the button, its name and the draft say it: "From 16 Nov
   * 2026", "Until 20 Nov 2026" unless given.
   */
  openRangeText?: OpenRangeText | undefined;
  /**
   * When a range chosen in the popup becomes the value. `select`: on the calendar's second
   * click, which closes the popup, as a field in a form wants. `apply`: the popup holds a
   * draft, which Apply makes the value and Cancel, Escape or a press outside drop, so a page
   * that reloads its data on a change (a report's filter) does it once. A date typed in the
   * fields, Clear and a form's reset change the value at once either way. `select` with the
   * fields, `apply` with the button (`trigger`).
   */
  commit?: DateRangeCommit | undefined;
  /**
   * What opens the calendar in the layout it draws: the two fields to type in with the
   * calendar button at their end (`fields`, the default), or one button that shows the range
   * as text, or the name of the preset chosen (`button`), beside a report's other filters.
   */
  trigger?: 'fields' | 'button' | undefined;
  /**
   * Named periods, one click each: beside the calendar in the layout it draws, and the
   * button names the range by the one it equals ("Last 7 days").
   */
  presets?: readonly DateRangePreset[] | undefined;
  /** The presets' group as a screen reader names it, in the layout it draws: "Presets" unless given. */
  presetsLabel?: string | undefined;
  /** The button's text while no range is chosen, in the layout it draws: "Any date" unless given. */
  placeholder?: string | undefined;
  /** The Apply button's text in the layout it draws with `commit="apply"`: "Apply" unless given. */
  applyText?: string | undefined;
  /** The Cancel button's text in the layout it draws with `commit="apply"`: "Cancel" unless given. */
  cancelText?: string | undefined;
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
 * With `trigger="button"` it draws one button instead of the fields, for a report's filter
 * bar: it shows the range in the page's locale ("16 – 20 Nov 2026"), the name of the preset
 * it equals, or `placeholder` ("Any date"), and commits on Apply (`commit`):
 *
 * ```tsx
 * <DateRangePicker trigger="button" presets={periods} value={range} onValueChange={setRange} />
 * ```
 *
 * With `openEnd` a range may leave an end open, as a filter allows: a switch over the
 * calendar (`boundLabels`) turns it from both ends ("Between") to one day from which on
 * ("From") or up to which ("Until"), picked with one click; the button says "From 16 Nov
 * 2026" (`openRangeText`). Its value's type says so:
 *
 * ```tsx
 * const [range, setRange] = useState<DateRange | OpenDateRange | null>(null);
 *
 * <DateRangePicker trigger="button" openEnd value={range} onValueChange={setRange} />
 * ```
 *
 * Children replace that layout, for presets or names of one's own. The box, the fields, the
 * calendar button, the error, the popup, its footer and Clear are DatePicker's parts, as they
 * are; the parts below are a range's own:
 *
 * ```tsx
 * <DateRangePicker value={range} onValueChange={setRange} locale={locale} months={2}>
 *   <DatePickerGroup>
 *     <DatePickerInput aria-label="From" />
 *     <DateRangePickerDash />
 *     <DatePickerInput end aria-label="To" />
 *     <DatePickerTrigger />
 *   </DatePickerGroup>
 *   <DatePickerError />
 *   <DatePickerContent>
 *     <CalendarMonths months={2} labels={calendarLabels} />
 *   </DatePickerContent>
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
 *
 * With `commit="apply"` the popup holds a draft: the second click and a preset only mark
 * the range, and the popup's footer says it (to a screen reader too, as it changes) beside
 * Cancel and Apply (`cancelText`, `applyText`), which Tab reaches after the calendar. Apply
 * makes it the value, once, and closes; Cancel, Escape (once it has dropped a half-chosen
 * range) and a press outside close and drop it. Focus goes back to the calendar button
 * either way. The fields show the draft while the popup is open. In a layout of one's own,
 * the footer's parts are `DateRangePickerDraft`, `DateRangePickerCancel` and
 * `DateRangePickerApply`:
 *
 * ```tsx
 * <DateRangePicker value={range} onValueChange={setRange} commit="apply">
 *   …
 *   <DatePickerContent>
 *     <CalendarMonths labels={calendarLabels} />
 *     <DatePickerFooter>
 *       <DateRangePickerDraft />
 *       <DateRangePickerCancel />
 *       <DateRangePickerApply />
 *     </DatePickerFooter>
 *   </DatePickerContent>
 * </DateRangePicker>
 * ```
 */
export function DateRangePicker<Value extends DateRange | OpenDateRange = DateRange>({
  value,
  defaultValue,
  onValueChange,
  trigger = 'fields',
  commit = trigger === 'button' ? 'apply' : 'select',
  openEnd = false,
  boundLabels,
  openRangeText,
  presets,
  presetsLabel = 'Presets',
  placeholder,
  size,
  calendarLabels,
  clearable,
  clearText,
  applyText,
  cancelText,
  controller: given,
  onOpenChange,
  locale,
  children,
  ...props
}: DateRangePickerProps<Value>) {
  // The same ends while they stay: callers pass a new object each render.
  const range = useEndsValue(value);
  const initial = useEndsValue(defaultValue);
  // Apply, Cancel and a preset close the popup through it, and a change asks it whether it's open.
  const [ownController] = useState(Headless.createDatePickerController);
  const controller = given ?? ownController;
  const language = useLocale(locale);
  const handle = usePrimitive(dateRangePicker, {
    value: range,
    defaultValue: initial,
    onValueChange: onValueChange as (
      value: DateRangeEnds | null,
      details: DateRangePickerValueDetails,
    ) => void,
    commit,
    openEnd,
    presets,
    openRangeText,
    chooseText: props.chooseText,
    locale: language,
    picker: controller,
  });
  const drafting = commit === 'apply';

  const footer = drafting ? (
    <DatePickerFooter>
      <DateRangePickerDraft />
      {clearable ? <DatePickerClear>{clearText}</DatePickerClear> : null}
      <DateRangePickerCancel>{cancelText}</DateRangePickerCancel>
      <DateRangePickerApply>{applyText}</DateRangePickerApply>
    </DatePickerFooter>
  ) : clearable ? (
    <DatePickerFooter>
      <DatePickerClear>{clearText}</DatePickerClear>
    </DatePickerFooter>
  ) : null;

  const calendar = (
    <>
      {openEnd && trigger === 'button' ? <DateRangePickerBounds labels={boundLabels} /> : null}
      <CalendarMonths months={props.months} labels={calendarLabels} />
      {footer}
    </>
  );

  const layout = children ?? (
    <>
      {trigger === 'button' ? (
        <DateRangePickerButton size={size} placeholder={placeholder} />
      ) : (
        <>
          <DatePickerGroup size={size}>
            <DatePickerInput />
            <DateRangePickerDash />
            <DatePickerInput end />
            <DatePickerTrigger />
          </DatePickerGroup>
          <DatePickerError />
        </>
      )}
      <DatePickerContent>
        {presets?.length ? (
          <>
            <DateRangePickerPresets aria-label={presetsLabel}>
              {presets.map((preset) => (
                <DateRangePickerPreset key={preset.label} value={preset.value}>
                  {preset.label}
                </DateRangePickerPreset>
              ))}
            </DateRangePickerPresets>
            <div>{calendar}</div>
          </>
        ) : (
          calendar
        )}
      </DatePickerContent>
    </>
  );

  return usePart(
    handle,
    'root',
    {},
    {
      render: (root, state) => (
        <PickerRoot
          {...mergeProps(root, defined(props))}
          locale={language}
          mode={state.bound === 'between' ? 'range' : 'single'}
          // A draft or an open end is the picker's to show; else ui-sdk holds the range.
          value={handle.api.managed() ? state.headlessValue : headlessRange(range)}
          defaultValue={headlessRange(initial)}
          onValueChange={(next, details) => handle.api.changed(next, details)}
          closeOnSelect={!drafting}
          controller={controller}
          onOpenChange={(next, details) => {
            onOpenChange?.(next, details);

            if (!details.canceled) {
              handle.api.opened();
            }
          }}
        >
          {layout}
        </PickerRoot>
      ),
    },
  );
}

const englishBoundLabels: DateRangeBoundLabels = {
  group: 'Range',
  between: 'Between',
  from: 'From',
  until: 'Until',
};

/** A whole range as ui-sdk's range mode holds it; `null` for none or one with an open end. */
const headlessRange = (value: DateRangeEnds | null | undefined) =>
  value === undefined
    ? undefined
    : value?.start && value.end
      ? ([value.start, value.end] as [string, string])
      : null;

function useEndsValue(
  value: DateRange | OpenDateRange | null | undefined,
): DateRangeEnds | null | undefined {
  const given = value !== undefined;
  const start = value?.start ?? null;
  const end = value?.end ?? null;

  return useMemo(
    () => (given ? (start || end ? { start, end } : null) : undefined),
    [given, start, end],
  );
}

/** The dash between the start's field and the end's. */
export function DateRangePickerDash(props: ComponentProps<'span'>) {
  return (
    <span data-slot="date-range-picker-dash" aria-hidden {...props}>
      –
    </span>
  );
}

export type DateRangePickerButtonProps = Loose<
  ComponentProps<typeof Headless.DatePickerTrigger>
> & {
  /** Its height, as a Button's: sm 32, md 36 (the default), lg 40 px. */
  size?: DatePickerSize | undefined;
  /** Its text while no range is chosen: "Any date" unless given. */
  placeholder?: string | undefined;
};

/**
 * One button that opens the calendar, for a report's filter bar, with a calendar's icon and
 * the range as text in the page's locale (`16 – 20 Nov 2026`, from the LocaleProvider or
 * `locale`), an open one as `openRangeText` says it ("From 16 Nov 2026"), the name of the
 * root's preset it equals, or `placeholder`. It shows the value, never the draft; its name for
 * a screen reader is "Choose dates, …" with that text, or the root's `chooseText`, and the
 * caller's `aria-label` wins. The popup opens under it; focus goes into the calendar and comes
 * back to it on closing. Children replace its icon and text.
 */
export function DateRangePickerButton({
  size,
  placeholder = 'Any date',
  render,
  children,
  ...props
}: DateRangePickerButtonProps) {
  return usePart(
    dateRangePicker,
    'button',
    {},
    {
      ...(children === undefined && {
        children: (state) => (
          <>
            <span data-slot="date-range-picker-button-icon" aria-hidden />
            <span data-slot="date-range-picker-button-text">{state.text ?? placeholder}</span>
          </>
        ),
      }),
      // ui-sdk's trigger under a slot of its own: its trigger slot is the box's calendar button's.
      render: (
        <Headless.DatePickerTrigger
          {...defined({ ...props, children })}
          data-size={size}
          render={withSlot('date-range-picker-button', 'button', render)}
        />
      ),
    },
  );
}

export interface DateRangePickerBoundsProps {
  /** Its names: English unless given, each the app's own in another language. */
  labels?: Partial<DateRangeBoundLabels> | undefined;
}

/**
 * The switch over the calendar with `openEnd`: both ends ("Between"), from a day on
 * ("From"), or up to a day ("Until"). A radio group (the arrow keys move and check), named
 * "Range"; turning it keeps the draft's day where it can, which the footer then says.
 */
export function DateRangePickerBounds({ labels }: DateRangePickerBoundsProps) {
  const names = { ...englishBoundLabels, ...labels };

  return usePart(
    dateRangePicker,
    'bounds',
    {},
    {
      render: <div data-slot="date-range-picker-bounds" />,
      children: (state) => (
        <SegmentedControl<DateRangeBound>
          aria-label={names.group}
          value={state.bound}
          onValueChange={(next) => {
            if (next) {
              state.choose(next);
            }
          }}
        >
          <SegmentedControlIndicator />
          <SegmentedControlItem value="between">{names.between}</SegmentedControlItem>
          <SegmentedControlItem value="from">{names.from}</SegmentedControlItem>
          <SegmentedControlItem value="until">{names.until}</SegmentedControlItem>
        </SegmentedControl>
      ),
    },
  );
}

/**
 * Ready periods beside the calendar ("Last 7 days", "This month"), one click each; the popup
 * lays them out beside it (above it on a narrow screen) whenever it holds them:
 *
 * ```tsx
 * <DatePickerContent>
 *   <DateRangePickerPresets aria-label="Presets">
 *     <DateRangePickerPreset value={week}>Last 7 days</DateRangePickerPreset>
 *     <DateRangePickerPresetSeparator />
 *     …
 *   </DateRangePickerPresets>
 *   <div>
 *     <CalendarMonths labels={calendarLabels} />
 *     <DatePickerFooter>…</DatePickerFooter>
 *   </div>
 * </DatePickerContent>
 * ```
 */
export function DateRangePickerPresets(props: ComponentProps<'fieldset'>) {
  return <fieldset data-slot="date-range-picker-presets" {...props} />;
}

export interface DateRangePickerPresetProps extends Loose<
  Omit<ComponentProps<typeof Headless.DatePickerPreset>, 'value' | 'children'>
> {
  /** The period it picks. */
  value: DateRange;
  children?: ReactNode;
}

/**
 * One ready period: picks `value` and closes, like the calendar's second click, or with
 * `commit="apply"` makes it the draft and turns the calendar to it; with the calendar on one
 * end (`openEnd`), it turns it back to both. The one equal to the chosen range is marked with
 * a tick and announced as pressed (ui-sdk's `aria-pressed`, `data-selected`).
 */
export function DateRangePickerPreset({ value, children, ...props }: DateRangePickerPresetProps) {
  const range = useMemo((): [string, string] => [value.start, value.end], [value.start, value.end]);

  return usePart(
    dateRangePicker,
    'preset',
    { value: `${value.start}/${value.end}` },
    {
      render: (preset, { between }) =>
        between ? (
          <Headless.DatePickerPreset {...mergeProps(preset, defined(props))} value={range}>
            {(state) => (
              <>
                <span data-slot="date-range-picker-preset-text">{children}</span>
                {state.selected ? <span data-slot="date-picker-preset-icon" aria-hidden /> : null}
              </>
            )}
          </Headless.DatePickerPreset>
        ) : (
          // ui-sdk's className and style may be functions of its state, which a plain button has
          // none of: only a string is handed on.
          <button
            {...preset}
            {...defined({
              disabled: props.disabled,
              className: typeof props.className === 'string' ? props.className : undefined,
            })}
            type="button"
            data-slot="date-picker-preset"
            aria-pressed={false}
          >
            <span data-slot="date-range-picker-preset-text">{children}</span>
          </button>
        ),
    },
    'button',
  );
}

/** A line between groups of presets (days, months, one's own). */
export function DateRangePickerPresetSeparator(props: ComponentProps<'hr'>) {
  return <hr data-slot="date-range-picker-preset-separator" {...props} />;
}

/**
 * The range the calendar holds, as text at the footer's start (`3 Nov – 9 Nov 2026`, `From
 * 3 Nov 2026`): with `commit="apply"` the draft, which a screen reader hears as it changes,
 * since the fields behind the popup can't be reached from it. Nothing while no range is chosen.
 */
export function DateRangePickerDraft(props: Omit<ComponentProps<'p'>, 'children'>) {
  return usePart(
    dateRangePicker,
    'draft',
    {},
    {
      render: <p data-slot="date-range-picker-draft" {...props} />,
      children: (state) => state.text,
    },
    'p',
  );
}

type HeadlessButtonProps = ComponentProps<typeof HeadlessButton.Button>;

export type DateRangePickerApplyProps = Loose<HeadlessButtonProps>;

/**
 * Makes the draft the value and closes the popup, with `commit="apply"`: "Apply" unless
 * given its text. Nothing changes when the draft is the value already; `event.preventDefault()` in
 * `onClick` keeps it from applying. It takes no variants: its look is its slot's,
 * `date-range-picker-apply` (date-picker.css).
 */
export function DateRangePickerApply({
  children = 'Apply',
  render,
  ...props
}: DateRangePickerApplyProps) {
  return usePart(
    dateRangePicker,
    'apply',
    {},
    {
      render: (
        <HeadlessButton.Button
          {...defined(props)}
          render={withSlot('date-range-picker-apply', 'button', render)}
        >
          {children}
        </HeadlessButton.Button>
      ),
    },
    'button',
  );
}

export type DateRangePickerCancelProps = Loose<HeadlessButtonProps>;

/**
 * Closes the popup and drops the draft: "Cancel" unless given its text. It takes no variants: its
 * look is its slot's, `date-range-picker-cancel` (date-picker.css).
 */
export function DateRangePickerCancel({
  children = 'Cancel',
  render,
  ...props
}: DateRangePickerCancelProps) {
  return usePart(
    dateRangePicker,
    'cancel',
    {},
    {
      render: (
        <HeadlessButton.Button
          {...defined(props)}
          render={withSlot('date-range-picker-cancel', 'button', render)}
        >
          {children}
        </HeadlessButton.Button>
      ),
    },
    'button',
  );
}

/** `30 Oct 2026 – 5 Nov 2026`; one day when both ends are the same; `null` for none. */
export function formatDateRange(value: DateRange | null, locale: string): string | null {
  if (!value) {
    return null;
  }

  const start = formatDate(value.start, locale);

  return value.start === value.end ? start : `${start} – ${formatDate(value.end, locale)}`;
}
