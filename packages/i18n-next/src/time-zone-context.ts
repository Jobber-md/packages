'use client';

import { createContext, createElement, use } from 'react';
import type { ReactNode } from 'react';

/*
 * The request's zone for client components (a zone read per request, say by its host): the
 * root layout's LocaleProvider passes it as a promise and doesn't wait for it, as the static
 * shell can't know it, so `useFormatter()` suspends until it arrives. On a navigation inside
 * the app it has long arrived. Without one, null: the fallback zone stands.
 */

const TimeZoneContext = createContext<Promise<string> | null>(null);

export function TimeZoneProvider({
  timeZone,
  children,
}: {
  timeZone: Promise<string>;
  children: ReactNode;
}): ReactNode {
  return createElement(TimeZoneContext, { value: timeZone }, children);
}

/** The request's zone, suspending until it is known; `null` where the app reads none. */
export function useRequestTimeZone(): string | null {
  const timeZone = use(TimeZoneContext);

  return timeZone ? use(timeZone) : null;
}
