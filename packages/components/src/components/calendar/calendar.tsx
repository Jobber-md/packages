'use client';

import { todayDate } from '@ui-sdk/core/date';
import * as Headless from '@ui-sdk/react/calendar';
import { useSyncExternalStore } from 'react';
import type { ComponentProps } from 'react';

import { repeat } from '@jobber-space/utils/arrays';

import { useLocale } from '#/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import { CalendarSkeleton } from './calendar-skeleton.js';
import type { CalendarSize } from './calendar-variants.js';

// Its controller, ui-sdk's: sets the value, the month shown or the focused day from outside.
export { createCalendarController } from '@ui-sdk/react/calendar';
export type { CalendarController } from '@ui-sdk/react/calendar';

/** The calendar's accessible names: English by default, each the app's own in another language. */
export interface CalendarLabels {
  /** "Previous month" */
  previous: string;
  /** "Next month" */
  next: string;
  /** The month's select: "Month". */
  month: string;
  /** The year's select: "Year". */
  year: string;
}

/** The calendar's names in English, which `labels` overrides one by one. */
const englishLabels: CalendarLabels = {
  previous: 'Previous month',
  next: 'Next month',
  month: 'Month',
  year: 'Year',
};

export type CalendarProps = Omit<
  Loose<ComponentProps<typeof Headless.Calendar>>,
  'children' | 'locale'
> & {
  /** The day cell, which every other size follows: sm 28, md 32 (as without one), lg 36 px in the theme. */
  size?: CalendarSize | undefined;
  /**
   * The language of the month and day names and of the first day of the week (`en-GB`,
   * `de`); the LocaleProvider's by default, else the page's `lang`.
   */
  locale?: string | undefined;
  /** The buttons' and selects' names: English by default, each the app's own in another language. */
  labels?: Partial<CalendarLabels> | undefined;
  /**
   * The first month's caption: the month and the year as selects (default), or
   * its name. The other months show their names.
   */
  caption?: 'selects' | 'label';
  /** Days with something on them (events): bold and underlined. */
  marked?: readonly string[];
};

/**
 * A month grid on ui-sdk, in the theme's colours. The week starts on the locale's first
 * day (`weekStartsOn` sets it); the month and the year are selects, and without `min` / `max` the years run ten
 * back and ten ahead of this one.
 *
 * It takes ui-sdk's calendar options as they are (`mode`, `value`,
 * `onValueChange`, `min`, `max`, `unavailable`, `months` …): values are ISO
 * strings, `'2026-11-01'`, and `['2026-11-01', '2026-11-07']` for a range.
 *
 * Every month shows six weeks (`fixedWeeks`, on by default), so the calendar keeps its height
 * from month to month and its skeleton's. `fixedWeeks={false}` shows only a month's own weeks.
 *
 * Today is marked once the calendar runs in the browser, and the default years
 * follow it then: a calendar rendered on the server shows the same on both sides,
 * and one with nothing chosen and no month is a skeleton there. `today` pins it
 * (a server's "today" passed down marks the same day everywhere).
 */
export function Calendar({
  locale,
  labels,
  caption = 'selects',
  marked = [],
  size,
  className,
  months = 1,
  min,
  max,
  today: todayProp,
  timeZone,
  weekStartsOn,
  showOutsideDays = true,
  fixedWeeks = true,
  monthFormat = 'short',
  weekdayFormat = 'short',
  ...props
}: CalendarProps) {
  const language = useLocale(locale);
  const browserToday = useToday(timeZone);
  const today = todayProp ?? browserToday;
  const year = today === null ? null : Number(today.slice(0, 4));

  // ui-sdk's options don't take an explicit `undefined` under exactOptionalPropertyTypes
  // (an upstream type issue): set only the ones there are.
  const first = min ?? (year === null ? undefined : `${year - 10}-01-01`);
  const last = max ?? (year === null ? undefined : `${year + 10}-12-31`);
  const known = {
    ...(first ? { min: first } : {}),
    ...(last ? { max: last } : {}),
    ...(today ? { today } : {}),
    ...(timeZone ? { timeZone } : {}),
  };

  // Nothing chosen and no month given: it opens on today's month, which only the browser
  // knows here (ui-sdk would read the server's clock, which a prerender refuses). The
  // server and the hydrating render show the skeleton; the month follows at once.
  const anchored = [props.value, props.defaultValue, props.month, props.defaultMonth].some(
    (option) => option !== undefined && option !== null,
  );

  if (today === null && !anchored) {
    return (
      <CalendarSkeleton
        size={size}
        months={months}
        className={typeof className === 'string' ? className : undefined}
      />
    );
  }

  return (
    <Headless.Calendar
      locale={language}
      months={months}
      {...(weekStartsOn === undefined ? {} : { weekStartsOn })}
      showOutsideDays={showOutsideDays}
      fixedWeeks={fixedWeeks}
      monthFormat={monthFormat}
      weekdayFormat={weekdayFormat}
      data-size={size}
      {...defined({ className })}
      {...known}
      {...defined(props)}
    >
      <CalendarMonths
        months={months}
        size={size}
        labels={labels}
        caption={caption}
        marked={marked}
      />
    </Headless.Calendar>
  );
}

export interface CalendarMonthsProps extends ComponentProps<'div'> {
  /** How many months show: the calendar's (or the date picker's) own `months`, 1 by default. */
  months?: number | undefined;
  /** The day cell, which every other size follows: sm 28, md 32 (as without one), lg 36 px in the theme. */
  size?: CalendarSize | undefined;
  /** The buttons' and selects' names: English by default, each the app's own in another language. */
  labels?: Partial<CalendarLabels> | undefined;
  /**
   * The first month's caption: the month and the year as selects (default), or its name.
   * The other months show their names.
   */
  caption?: 'selects' | 'label' | undefined;
  /** Days with something on them (events): bold and underlined. */
  marked?: readonly string[] | undefined;
}

/**
 * The months of a calendar, in the theme's look: the heading for screen readers, the
 * previous and next buttons, and a grid for each month under its caption. ui-sdk's calendar
 * parts read the calendar they're in, so the same months render inside Calendar and inside a
 * date picker's popup, where ui-sdk's date picker is the calendar:
 *
 * ```tsx
 * <DatePickerContent>
 *   <CalendarMonths labels={calendarLabels} />
 *   <DatePickerFooter>…</DatePickerFooter>
 * </DatePickerContent>
 * ```
 *
 * The month names come from the calendar's own (its `locale` and `monthFormat`); each
 * caption reads its month from its grid.
 */
export function CalendarMonths({
  months = 1,
  size,
  labels: given,
  caption = 'selects',
  marked = [],
  ...props
}: CalendarMonthsProps) {
  const labels = { ...englishLabels, ...given };
  const markedDays = new Set(marked);

  return (
    <div data-slot="calendar-months" data-size={size} {...props}>
      {/* Names the months shown for screen readers and announces each turn. */}
      <Headless.CalendarHeading />
      <div data-slot="calendar-nav">
        <Headless.CalendarPrevious aria-label={labels.previous}>
          <span data-slot="calendar-previous-icon" aria-hidden />
        </Headless.CalendarPrevious>
        <Headless.CalendarNext aria-label={labels.next}>
          <span data-slot="calendar-next-icon" aria-hidden />
        </Headless.CalendarNext>
      </div>
      {repeat(months, (offset) => (
        <Headless.CalendarGrid
          key={offset}
          offset={offset}
          // The month's caption sits above its grid, from the grid's own state.
          render={(grid, state) => (
            <div data-slot="calendar-month">
              <div data-slot="calendar-caption">
                {offset === 0 && caption === 'selects' ? (
                  <>
                    <Headless.CalendarMonthSelect aria-label={labels.month} render={dropdown} />
                    <Headless.CalendarYearSelect aria-label={labels.year} render={dropdown} />
                  </>
                ) : (
                  <span data-slot="calendar-caption-label" aria-hidden>
                    {state.label}
                  </span>
                )}
              </div>
              <table {...grid} />
            </div>
          )}
        >
          <Headless.CalendarWeekdays>
            {(index) => <Headless.CalendarWeekday index={index} />}
          </Headless.CalendarWeekdays>
          <Headless.CalendarWeeks>
            {(cell) => (
              <Headless.CalendarDay
                value={cell.date}
                data-marked={markedDays.has(cell.date) ? '' : undefined}
              >
                {(day) => <span data-slot="calendar-day-label">{day.label}</span>}
              </Headless.CalendarDay>
            )}
          </Headless.CalendarWeeks>
        </Headless.CalendarGrid>
      ))}
    </div>
  );
}

type SelectState = Parameters<
  Extract<
    ComponentProps<typeof Headless.CalendarMonthSelect>['render'],
    (...args: never[]) => unknown
  >
>[1];

/**
 * The month's or the year's select: the native <select> lies invisible over the label, which
 * shows the option chosen, named as the calendar names it.
 */
function dropdown(select: ComponentProps<'select'>, state: SelectState) {
  return (
    <span data-slot="calendar-dropdown">
      <select {...select} />
      <span data-slot="calendar-dropdown-label" aria-hidden>
        {state.options.find((option) => option.value === state.value)?.label ?? state.value}
        <span data-slot="calendar-dropdown-icon" />
      </span>
    </span>
  );
}

function subscribeNever() {
  return () => {};
}

/**
 * Today in the browser (in `timeZone` when given); `null` on the server and while
 * hydrating, so a calendar rendered on both sides starts the same, and a prerender never
 * reads the clock. A calendar that mounts later, in a popup, has it from its first render:
 * the tab stop, and so the focus on opening, is on today straight away.
 */
function useToday(timeZone: string | undefined): string | null {
  return useSyncExternalStore(
    subscribeNever,
    () => todayDate(timeZone),
    () => null,
  );
}
