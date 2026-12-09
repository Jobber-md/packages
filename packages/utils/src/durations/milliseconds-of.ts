import { secondsOf } from './seconds-of.js';
import type { Span } from './span.js';

/** A span in milliseconds, as a timer or a `…Ms` option takes it: `millisecondsOf({ minutes: 15 })` is 900 000. */
export function millisecondsOf(span: Span): number {
  return secondsOf(span) * 1000;
}
