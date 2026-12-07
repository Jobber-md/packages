'use client';

import type { ChangeDetails } from '@ui-sdk/core';
import * as Sdk from '@ui-sdk/react/date-picker';
import { CalendarIcon, CheckIcon } from 'lucide-react';
import { createContext, use, useMemo, useState } from 'react';
import type { ComponentProps, MouseEvent, ReactNode } from 'react';

import { Button } from '#/components/button/button.js';
import type { ButtonProps } from '#/components/button/button.js';
import { buttonStyles } from '#/components/button/button.styles.js';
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
  SdkValue,
} from '#/components/date-picker/picker.js';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '#/components/segmented-control/segmented-control.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { ControlSize } from '#/styles/recipes.js';
import { cn, mergeClass } from '#/utils/cn.js';

import {
  boundOf,
  changeIsDraft,
  endsKey,
  formatShortRange,
  fromSdkValue,
  pressDetails,
  toSdkValue,
  valueForBound,
} from './date-range-picker.core.js';
import type { DateRangeBound, DateRangeCommit, DateRangeEnds } from './date-range-picker.core.js';

const styles = datePickerStyles();

/** A closed range of days, both ends included, as ISO dates: `'2026-11-01'`. */
export interface DateRange {
  start: string;
  end: string;
}

export type { DateRangeCommit } from './date-range-picker.core.js';

/** A named period: "Last 7 days", "November 2026". */
export interface DateRangePreset {
  label: string;
  value: DateRange;
}

/**
 * Why the range changed, as ui-sdk's DatePicker says it (a day pressed, a date typed, a
 * preset, Clear…), or `apply-press`: Apply made the draft the value.
 */
export type DateRangePickerValueDetails = PickerValueDetails | ChangeDetails<'apply-press'>;

/**
 * A range with one end open, as a filter allows: from a day on (`end: null`), or up to a
 * day (`start: null`). A picker gives one only with `openEnd`.
 */
export type OpenDateRange = { start: string; end: null } | { start: null; end: string };

export type { DateRangeBound } from './date-range-picker.core.js';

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

/** A range with an open end as text, from its one day as the locale writes it (`16 Nov 2026`). */
export type OpenRangeText = (bound: 'from' | 'until', date: string) => string;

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
 *   <DateRangePickerContent>
 *     <DateRangePickerCalendar labels={calendarLabels} />
 *     <DateRangePickerFooter>
 *       <DateRangePickerDraft />
 *       <DateRangePickerCancel />
 *       <DateRangePickerApply />
 *     </DateRangePickerFooter>
 *   </DateRangePickerContent>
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
  openRangeText = englishOpenRangeText,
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
  children,
  ...props
}: DateRangePickerProps<Value>) {
  // The same ends while they stay: callers pass a new object each render.
  const range = useEndsValue(value);
  const initial = useEndsValue(defaultValue);
  // Apply and Cancel close the popup through it, and a change asks it whether it's open.
  const [ownController] = useState(Sdk.createDatePickerController);
  const controller = given ?? ownController;
  // A draft, or an end left open, which ui-sdk's range can't hold: ui-sdk is then given what
  // to show, and an uncontrolled value is kept here.
  const managed = commit === 'apply' || openEnd;
  const [own, setOwn] = useState<DateRangeEnds | null>(initial ?? null);
  // `undefined` while there is none: the popup shows the value.
  const [draft, setDraft] = useState<DateRangeEnds | null | undefined>(undefined);
  // The bound the switch was turned to in the open popup; else the shown value's.
  const [chosenBound, setChosenBound] = useState<DateRangeBound | undefined>(undefined);
  const drafting = commit === 'apply';
  const applied = range === undefined ? own : range;
  const shown = draft === undefined ? applied : draft;
  const bound = openEnd ? (chosenBound ?? boundOf(shown)) : 'between';

  const emit = (next: DateRangeEnds | null, details: DateRangePickerValueDetails) => {
    onValueChange?.(next as Value | null, details);
  };

  // A change that is the value at once: emitted, and kept here unless the caller cancels it.
  const take = (next: DateRangeEnds | null, details: DateRangePickerValueDetails) => {
    emit(next, details);

    if (!details.canceled) {
      setOwn(next);
      setDraft(undefined);
    }
  };

  const change = (next: SdkValue, details: PickerValueDetails) => {
    const ends = fromSdkValue(next, bound);

    if (!managed) {
      emit(ends, details);

      return;
    }

    if (drafting && changeIsDraft(details.reason, controller.isOpen())) {
      setDraft(ends);

      return;
    }

    take(ends, details);
  };

  const close = (event: MouseEvent) => {
    controller.setOpen(false, { reason: 'close-press', event: event.nativeEvent });
  };

  const apply = (event: MouseEvent) => {
    if (draft !== undefined && endsKey(draft) !== endsKey(applied)) {
      const details = pressDetails('apply-press', event.nativeEvent);

      emit(draft, details);

      if (details.canceled) {
        return;
      }

      setOwn(draft);
    }

    close(event);
  };

  const chooseBound = (next: DateRangeBound) => {
    setChosenBound(next);

    // The draft keeps the day it can; with the second click committing, the value stays
    // until a day is pressed.
    if (drafting) {
      setDraft(valueForBound(shown, next));
    }
  };

  // A preset pressed while the calendar picks one end, which ui-sdk's single mode can't take
  // as a range: the calendar turns back to both ends, and the range is the draft or the value.
  const pickPreset = (preset: DateRange, event: MouseEvent) => {
    setChosenBound(undefined);
    controller.setMonth(preset.start.slice(0, 7), { reason: 'imperative' });

    if (drafting) {
      setDraft(preset);

      return;
    }

    const details = pressDetails('preset-press', event.nativeEvent);

    take(preset, details);

    if (!details.canceled) {
      controller.setOpen(false, { reason: 'preset-press', event: event.nativeEvent });
    }
  };

  const context: RangeContextValue = {
    applied: managed ? applied : undefined,
    apply: drafting ? apply : nothing,
    cancel: drafting ? close : nothing,
    presets,
    bound,
    chooseBound,
    pickPreset,
    openRangeText,
  };

  const footer = drafting ? (
    <DateRangePickerFooter>
      <DateRangePickerDraft />
      {clearable ? <DateRangePickerClear>{clearText}</DateRangePickerClear> : null}
      <DateRangePickerCancel>{cancelText}</DateRangePickerCancel>
      <DateRangePickerApply>{applyText}</DateRangePickerApply>
    </DateRangePickerFooter>
  ) : clearable ? (
    <DateRangePickerFooter>
      <DateRangePickerClear>{clearText}</DateRangePickerClear>
    </DateRangePickerFooter>
  ) : null;

  const calendar = (
    <>
      {openEnd && trigger === 'button' ? <DateRangePickerBounds labels={boundLabels} /> : null}
      <DateRangePickerCalendar labels={calendarLabels} />
      {footer}
    </>
  );

  return (
    <RangeContext value={context}>
      <PickerRoot
        mode={bound === 'between' ? 'range' : 'single'}
        value={managed ? toSdkValue(shown, bound) : sdkRange(range)}
        defaultValue={sdkRange(initial)}
        onValueChange={change}
        closeOnSelect={!drafting}
        controller={controller}
        onOpenChange={(next, details) => {
          onOpenChange?.(next, details);

          // Each opening starts from the value, and each closing drops the draft (Apply's
          // has made it the value first) and what the switch was turned to.
          if (!details.canceled) {
            setDraft(undefined);
            setChosenBound(undefined);
          }
        }}
        {...props}
      >
        {children ?? (
          <>
            {trigger === 'button' ? (
              <DateRangePickerButton size={size} placeholder={placeholder} />
            ) : (
              <>
                <DateRangePickerGroup size={size}>
                  <DateRangePickerInput />
                  <DateRangePickerDash />
                  <DateRangePickerInput end />
                  <DateRangePickerTrigger />
                </DateRangePickerGroup>
                <DateRangePickerError />
              </>
            )}
            {presets?.length ? (
              <DateRangePickerContent className={styles.split()}>
                <DateRangePickerPresets aria-label={presetsLabel}>
                  {presets.map((preset) => (
                    <DateRangePickerPreset key={preset.label} value={preset.value}>
                      {preset.label}
                    </DateRangePickerPreset>
                  ))}
                </DateRangePickerPresets>
                <div>{calendar}</div>
              </DateRangePickerContent>
            ) : (
              <DateRangePickerContent>{calendar}</DateRangePickerContent>
            )}
          </>
        )}
      </PickerRoot>
    </RangeContext>
  );
}

const englishOpenRangeText: OpenRangeText = (bound, date) =>
  bound === 'from' ? `From ${date}` : `Until ${date}`;

const englishBoundLabels: DateRangeBoundLabels = {
  group: 'Range',
  between: 'Between',
  from: 'From',
  until: 'Until',
};

/** A whole range as ui-sdk's range mode holds it; `null` for none or one with an open end. */
const sdkRange = (value: DateRangeEnds | null | undefined) =>
  value === undefined ? undefined : (toSdkValue(value, 'between') as [string, string] | null);

interface RangeContextValue {
  /** The value when the picker keeps it (a draft, an open end), which the draft doesn't change; else unset (ui-sdk's is). */
  applied?: DateRangeEnds | null | undefined;
  apply: (event: MouseEvent) => void;
  cancel: (event: MouseEvent) => void;
  /** The root's named periods, which the button names a range by. */
  presets?: readonly DateRangePreset[] | undefined;
  /** Which ends the calendar picks, and the switch that turns it. */
  bound: DateRangeBound;
  chooseBound: (bound: DateRangeBound) => void;
  /** A preset pressed while the calendar picks one end. */
  pickPreset: (preset: DateRange, event: MouseEvent) => void;
  openRangeText: OpenRangeText;
}

const nothing = () => {};

const RangeContext = createContext<RangeContextValue>({
  apply: nothing,
  cancel: nothing,
  bound: 'between',
  chooseBound: nothing,
  pickPreset: nothing,
  openRangeText: englishOpenRangeText,
});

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

/** The picker's value, never the draft. */
function useAppliedEnds(): DateRangeEnds | null {
  const { value } = usePicker();
  const { applied } = use(RangeContext);

  if (applied !== undefined) {
    return applied;
  }

  return Array.isArray(value) ? { start: value[0], end: value[1] } : null;
}

/** Ends as text: a whole range as `formatRange` writes it, an open one by `openRangeText`. */
function useEndsText() {
  const { locale } = usePicker();
  const { openRangeText } = use(RangeContext);

  return (value: DateRangeEnds | null, whole: (start: string, end: string) => string) => {
    if (value?.start && value.end) {
      return whole(value.start, value.end);
    }

    if (value?.start) {
      return openRangeText('from', formatDate(value.start, locale) ?? value.start);
    }

    if (value?.end) {
      return openRangeText('until', formatDate(value.end, locale) ?? value.end);
    }

    return null;
  };
}

/** The picker's range as the calendar button names it, or `null`. */
function useShownRange() {
  const { locale } = usePicker();
  const text = useEndsText();

  return text(useAppliedEnds(), (start, end) => formatDateRange({ start, end }, locale) ?? '');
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

export type DateRangePickerButtonProps = Loose<ComponentProps<typeof Sdk.DatePickerTrigger>> & {
  /** Its height, as a Button's: sm 32, md 36 (the default), lg 40 px. */
  size?: ControlSize | undefined;
  /** Its text while no range is chosen: "Any date" unless given. */
  placeholder?: string | undefined;
};

/**
 * One button that opens the calendar, for a report's filter bar: an outline button, as the
 * filters beside it, with a calendar and the range as text in the page's locale (`16 – 20
 * Nov 2026`, from the LocaleProvider or `locale`), an open one as `openRangeText` says it
 * ("From 16 Nov 2026"), the name of the root's preset it equals, or `placeholder`. It shows
 * the value, never the draft. A screen reader hears "Choose
 * dates, 16 – 20 Nov 2026"; the caller's `aria-label` wins. The popup opens under it; focus
 * goes into the calendar and comes back to it on closing. Children replace its icon and text.
 */
export function DateRangePickerButton({
  size,
  placeholder = 'Any date',
  className,
  children,
  ...props
}: DateRangePickerButtonProps) {
  const { locale, groupRef } = usePicker();
  const { presets } = use(RangeContext);
  const value = useAppliedEnds();
  const text = useEndsText();
  const preset = presets?.find(
    ({ value: { start, end } }) => start === value?.start && end === value?.end,
  );
  const shown = preset?.label ?? text(value, (start, end) => formatShortRange(start, end, locale));

  return (
    <Sdk.DatePickerTrigger
      aria-label={chooseDatesLabel(shown)}
      {...defined(props)}
      // The popup lines up with it, as with the fields' box.
      ref={(element: HTMLButtonElement | null) => {
        groupRef.current = element;
      }}
      data-placeholder={shown === null ? '' : undefined}
      className={mergeClass(
        cn(buttonStyles({ variant: 'outline', tone: 'neutral', size }), styles.button()),
        className,
      )}
    >
      {children ?? (
        <>
          <CalendarIcon aria-hidden />
          <span className={styles.buttonText()}>{shown ?? placeholder}</span>
        </>
      )}
    </Sdk.DatePickerTrigger>
  );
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

/**
 * The calendar of the popup: two clicks choose a range and close it, or with
 * `commit="apply"` mark the draft.
 */
export function DateRangePickerCalendar(props: DateRangePickerCalendarProps) {
  return <PickerCalendar dataSlot="date-range-picker-calendar" {...props} />;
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
  const { bound, chooseBound } = use(RangeContext);
  const names = { ...englishBoundLabels, ...labels };

  return (
    <div data-slot="date-range-picker-bounds" className={styles.bounds()}>
      <SegmentedControl<DateRangeBound>
        aria-label={names.group}
        size="sm"
        value={bound}
        onValueChange={(next) => {
          if (next) {
            chooseBound(next);
          }
        }}
      >
        <SegmentedControlIndicator />
        <SegmentedControlItem value="between">{names.between}</SegmentedControlItem>
        <SegmentedControlItem value="from">{names.from}</SegmentedControlItem>
        <SegmentedControlItem value="until">{names.until}</SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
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
 * One ready period: picks `value` and closes, like the calendar's second click, or with
 * `commit="apply"` makes it the draft and turns the calendar to it; with the calendar on one
 * end (`openEnd`), it turns it back to both. The one equal to the
 * chosen range is marked with a tick and announced as pressed (ui-sdk's `aria-pressed`,
 * `data-selected`).
 */
export function DateRangePickerPreset({
  value,
  className,
  children,
  ...props
}: DateRangePickerPresetProps) {
  const range = useMemo((): [string, string] => [value.start, value.end], [value.start, value.end]);
  const { bound, pickPreset } = use(RangeContext);

  // While the calendar picks one end, ui-sdk's single mode can't take a range: the press is
  // the picker's own, which turns the calendar back to both ends.
  if (bound !== 'between') {
    return (
      <button
        type="button"
        data-slot="date-picker-preset"
        aria-pressed={false}
        disabled={props.disabled}
        onClick={(event) => pickPreset(value, event)}
        className={cn(styles.preset(), typeof className === 'string' ? className : undefined)}
      >
        <span className="truncate">{children}</span>
      </button>
    );
  }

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

/** A row under the calendar for Clear, Cancel and Apply, at its end. */
export function DateRangePickerFooter(props: ComponentProps<'div'>) {
  return <PickerFooter dataSlot="date-range-picker-footer" {...props} />;
}

/**
 * Empties the picker and closes it, with `commit="apply"` too (the filter removed at once);
 * its text as children.
 */
export function DateRangePickerClear(props: ComponentProps<typeof PickerClear>) {
  return <PickerClear {...props} />;
}

/**
 * The range the calendar holds, as text at the footer's start (`3 Nov – 9 Nov 2026`, `From
 * 3 Nov 2026`): with
 * `commit="apply"` the draft, which a screen reader hears as it changes, since the fields
 * behind the popup can't be reached from it. Nothing while no range is chosen.
 */
export function DateRangePickerDraft({
  className,
  ...props
}: Omit<ComponentProps<'p'>, 'children'>) {
  const { value, locale } = usePicker();
  const { bound } = use(RangeContext);
  const text = useEndsText();

  return (
    <p
      data-slot="date-range-picker-draft"
      aria-live="polite"
      aria-atomic
      className={cn(styles.draft(), className)}
      {...props}
    >
      {text(
        fromSdkValue(value, bound),
        (start, end) => formatDateRange({ start, end }, locale) ?? '',
      )}
    </p>
  );
}

export type DateRangePickerApplyProps = ButtonProps;

/**
 * Makes the draft the value and closes the popup, with `commit="apply"`: "Apply" unless
 * given its text, a small solid button. Nothing changes when the draft is the value already;
 * `event.preventDefault()` in `onClick` keeps it from applying.
 */
export function DateRangePickerApply({
  onClick,
  children = 'Apply',
  ...props
}: DateRangePickerApplyProps) {
  const { apply } = use(RangeContext);

  return (
    <Button
      size="sm"
      {...props}
      onClick={(event, details) => {
        onClick?.(event, details);

        if (!event.defaultPrevented) {
          apply(event);
        }
      }}
    >
      {children}
    </Button>
  );
}

export type DateRangePickerCancelProps = ButtonProps;

/** Closes the popup and drops the draft: "Cancel" unless given its text, a small outline button. */
export function DateRangePickerCancel({
  onClick,
  children = 'Cancel',
  ...props
}: DateRangePickerCancelProps) {
  const { cancel } = use(RangeContext);

  return (
    <Button
      variant="outline"
      tone="neutral"
      size="sm"
      {...props}
      onClick={(event, details) => {
        onClick?.(event, details);

        if (!event.defaultPrevented) {
          cancel(event);
        }
      }}
    >
      {children}
    </Button>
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
