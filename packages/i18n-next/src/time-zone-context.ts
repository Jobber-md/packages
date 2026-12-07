'use client';

import { createContext, createElement, use } from 'react';
import type { ReactNode } from 'react';

/*
 * The request's zone for client components (a zone read per request, say by its host): the
 * root layout's LocaleProvider passes it as a promise and doesn't wait for it, as the static
 * shell can't know it, so `useFormatter()` suspends until it arrives. On a navigation inside
 * the app it has long arrived. Without one, null: the fallback zone stands. A part of a page
 * with a zone of its own (a segment's, `/company/[company]`) wraps its subtree in a
 * TimeZoneProvider of its own, with the zone or its promise: the nearest one wins.
 */

const TimeZoneContext = createContext<Promise<string> | string | null>(null);

/**
 * The zone of the client components below it, `useFormatter()`'s: a string, or a promise
 * `useFormatter()` suspends on until it arrives. Server components keep the request's zone
 * (`getFormatter()`): one that formats a segment's dates makes its formatter with
 * `createFormatter({ locale, timeZone })` of `./server`.
 */
export function TimeZoneProvider({
  timeZone,
  children,
}: {
  timeZone: Promise<string> | string;
  children: ReactNode;
}): ReactNode {
  return createElement(TimeZoneContext, { value: timeZone }, children);
}

/** The nearest provider's zone, suspending until it is known; `null` where there is none. */
export function useRequestTimeZone(): string | null {
  const timeZone = use(TimeZoneContext);

  return typeof timeZone === 'string' ? timeZone : timeZone ? use(timeZone) : null;
}
