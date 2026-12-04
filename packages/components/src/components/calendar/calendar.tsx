'use client';

import * as Sdk from '@ui-sdk/react/calendar';
import { useSyncExternalStore } from 'react';
import type { ComponentProps } from 'react';

import { useLocale } from '#/components/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import { todayDate } from '#/utils/today-date.js';
import type { VariantProps } from '#/utils/tv.js';

import { CalendarMonths } from './calendar-months.js';
import type { CalendarLabels } from './calendar-months.js';
import { CalendarSkeleton } from './calendar-skeleton.js';
import { calendarStyles } from './calendar.styles.js';

const styles = calendarStyles();

// Its controller, ui-sdk's: sets the value, the month shown or the focused day from outside.
export { createCalendarController } from '@ui-sdk/react/calendar';
export type { CalendarController } from '@ui-sdk/react/calendar';

export type { CalendarLabels } from './calendar-months.js';

export type CalendarProps = Omit<
  Loose<ComponentProps<typeof Sdk.Calendar>>,
  'children' | 'locale'
> &
  VariantProps<typeof calendarStyles> & {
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
        className={typeof className === 'string' ? className : undefined}
      />
    );
  }

  return (
    <Sdk.Calendar
      locale={language}
      months={months}
      {...(weekStartsOn === undefined ? {} : { weekStartsOn })}
      showOutsideDays={showOutsideDays}
      monthFormat={monthFormat}
      weekdayFormat={weekdayFormat}
      className={mergeClass(styles.root({ size }), className)}
      {...known}
      {...defined(props)}
    >
      <CalendarMonths
        months={months}
        language={language}
        monthFormat={monthFormat}
        labels={labels}
        caption={caption}
        marked={marked}
        size={size}
      />
    </Sdk.Calendar>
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
