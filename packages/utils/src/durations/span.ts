/**
 * A length of time by its units, each optional: `{ minutes: 15 }`, `{ hours: 1, minutes: 30 }`.
 * A week is 7 days and a day 24 hours: a span is a fixed length, not a calendar step, which a
 * daylight-saving change would make shorter or longer.
 */
export interface Span {
  readonly weeks?: number;
  readonly days?: number;
  readonly hours?: number;
  readonly minutes?: number;
  readonly seconds?: number;
}
