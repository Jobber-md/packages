import type { Span } from './span.js';

/** A span in seconds: `secondsOf({ minutes: 15 })` is 900. */
export function secondsOf({
  weeks = 0,
  days = 0,
  hours = 0,
  minutes = 0,
  seconds = 0,
}: Span): number {
  return (((weeks * 7 + days) * 24 + hours) * 60 + minutes) * 60 + seconds;
}
