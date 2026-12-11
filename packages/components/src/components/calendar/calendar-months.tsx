'use client';

import { monthNames } from '@ui-sdk/core/date';
import * as Sdk from '@ui-sdk/react/calendar';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

import { repeat } from '#/utils/repeat.js';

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

export type CalendarMonthFormat = 'long' | 'short' | 'narrow';

export interface CalendarMonthsProps {
  /** How many months show, as the calendar's (or the date picker's) own `months`. */
  months: number;
  /** The `Intl` locale: the month names under the selects. */
  language: string;
  monthFormat: CalendarMonthFormat;
  labels?: Partial<CalendarLabels> | undefined;
  caption: 'selects' | 'label';
  marked: readonly string[];
}

/**
 * The months of a calendar, in the theme's look: the heading for screen readers, the
 * previous and next buttons, and a grid for each month under its caption. ui-sdk's
 * calendar parts read the calendar they're in, so the same months render inside our
 * Calendar and inside a date picker's popup (where ui-sdk's DatePicker is the calendar).
 * Each caption reads its month from its grid, not from the root.
 */
export function CalendarMonths({
  months,
  language,
  monthFormat,
  labels: given,
  caption,
  marked,
}: CalendarMonthsProps) {
  const labels = { ...englishLabels, ...given };
  const markedDays = new Set(marked);
  const names = monthNames(language, monthFormat);

  return (
    <div data-slot="calendar-months">
      {/* Names the months shown for screen readers and announces each turn. */}
      <Sdk.CalendarHeading className="sr-only" />
      <div data-slot="calendar-nav">
        <Sdk.CalendarPrevious aria-label={labels.previous}>
          <ChevronLeftIcon aria-hidden />
        </Sdk.CalendarPrevious>
        <Sdk.CalendarNext aria-label={labels.next}>
          <ChevronRightIcon aria-hidden />
        </Sdk.CalendarNext>
      </div>
      {repeat(months, (offset) => (
        <Sdk.CalendarGrid
          key={offset}
          offset={offset}
          // The month's caption sits above its grid, from the grid's own state.
          render={(props, grid) => (
            <div data-slot="calendar-month">
              <div data-slot="calendar-caption">
                {offset === 0 && caption === 'selects' ? (
                  <>
                    <Sdk.CalendarMonthSelect
                      aria-label={labels.month}
                      // The native <select> lies invisible over the label, which shows its value.
                      render={(select, state) => (
                        <span data-slot="calendar-dropdown">
                          <select {...select} />
                          <span data-slot="calendar-dropdown-label" aria-hidden>
                            {names[state.value - 1]}
                            <ChevronDownIcon />
                          </span>
                        </span>
                      )}
                    />
                    <Sdk.CalendarYearSelect
                      aria-label={labels.year}
                      render={(select, state) => (
                        <span data-slot="calendar-dropdown">
                          <select {...select} />
                          <span data-slot="calendar-dropdown-label" aria-hidden>
                            {state.value}
                            <ChevronDownIcon />
                          </span>
                        </span>
                      )}
                    />
                  </>
                ) : (
                  <span data-slot="calendar-caption-label" aria-hidden>
                    {grid.label}
                  </span>
                )}
              </div>
              <table {...props} />
            </div>
          )}
        >
          <Sdk.CalendarWeekdays>
            {(index) => <Sdk.CalendarWeekday index={index} />}
          </Sdk.CalendarWeekdays>
          <Sdk.CalendarWeeks>
            {(cell) => (
              <Sdk.CalendarDay
                value={cell.date}
                data-marked={markedDays.has(cell.date) ? '' : undefined}
              >
                {(day) => <span data-slot="calendar-day-label">{day.label}</span>}
              </Sdk.CalendarDay>
            )}
          </Sdk.CalendarWeeks>
        </Sdk.CalendarGrid>
      ))}
    </div>
  );
}
