'use client';

import { monthNames } from '@ui-sdk/core/date';
import * as Sdk from '@ui-sdk/react/calendar';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

import { repeat } from '#/utils/repeat.js';
import type { VariantProps } from '#/utils/tv.js';
import { variantCache } from '#/utils/variant-cache.js';

import { calendarStyles } from './calendar.styles.js';

// One look per size, made once: its slots are read all over a month's grid.
const lookOf = variantCache(calendarStyles);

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

export interface CalendarMonthsProps extends VariantProps<typeof calendarStyles> {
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
  size,
}: CalendarMonthsProps) {
  const labels = { ...englishLabels, ...given };
  const styles = lookOf({ size });
  const markedDays = new Set(marked);
  const names = monthNames(language, monthFormat);

  return (
    <div className={styles.months()}>
      {/* Names the months shown for screen readers and announces each turn. */}
      <Sdk.CalendarHeading className="sr-only" />
      <div className={styles.nav()}>
        <Sdk.CalendarPrevious aria-label={labels.previous} className={styles.previous()}>
          <ChevronLeftIcon aria-hidden className={styles.chevron()} />
        </Sdk.CalendarPrevious>
        <Sdk.CalendarNext aria-label={labels.next} className={styles.next()}>
          <ChevronRightIcon aria-hidden className={styles.chevron()} />
        </Sdk.CalendarNext>
      </div>
      {repeat(months, (offset) => (
        <Sdk.CalendarGrid
          key={offset}
          offset={offset}
          className={styles.grid()}
          // The month's caption sits above its grid, from the grid's own state.
          render={(props, grid) => (
            <div className={styles.month()}>
              <div className={styles.caption()}>
                {offset === 0 && caption === 'selects' ? (
                  <>
                    <Sdk.CalendarMonthSelect
                      aria-label={labels.month}
                      className={styles.select()}
                      // The native <select> lies invisible over the label, which shows its value.
                      render={(select, state) => (
                        <span className={styles.dropdown()}>
                          <select {...select} />
                          <span aria-hidden className={styles.dropdownLabel()}>
                            {names[state.value - 1]}
                            <ChevronDownIcon />
                          </span>
                        </span>
                      )}
                    />
                    <Sdk.CalendarYearSelect
                      aria-label={labels.year}
                      className={styles.select()}
                      render={(select, state) => (
                        <span className={styles.dropdown()}>
                          <select {...select} />
                          <span aria-hidden className={styles.dropdownLabel()}>
                            {state.value}
                            <ChevronDownIcon />
                          </span>
                        </span>
                      )}
                    />
                  </>
                ) : (
                  <span aria-hidden className={styles.captionLabel()}>
                    {grid.label}
                  </span>
                )}
              </div>
              <table {...props} />
            </div>
          )}
        >
          <Sdk.CalendarWeekdays className={styles.weekdays()}>
            {(index) => <Sdk.CalendarWeekday index={index} className={styles.weekday()} />}
          </Sdk.CalendarWeekdays>
          <Sdk.CalendarWeeks className={styles.weeks()}>
            {(cell) => (
              <Sdk.CalendarDay
                value={cell.date}
                data-marked={markedDays.has(cell.date) ? '' : undefined}
                className={styles.day()}
              >
                {(day) => <span className={styles.dayLabel()}>{day.label}</span>}
              </Sdk.CalendarDay>
            )}
          </Sdk.CalendarWeeks>
        </Sdk.CalendarGrid>
      ))}
    </div>
  );
}
