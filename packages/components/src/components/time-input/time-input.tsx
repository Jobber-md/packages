'use client';

import * as Headless from '@ui-sdk/react/time-input';
import type { ComponentProps } from 'react';

import { segmentRender } from '#/components/date-input/segment-render.js';
import type { ControlSize } from '#/components/input/control-size.js';
import { useLocale } from '#/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

export { createTimeInputController } from '@ui-sdk/react/time-input';
export type {
  HourCycle,
  TimeInputController,
  TimeInputGranularity,
} from '@ui-sdk/react/time-input';

type HeadlessTimeInputProps = ComponentProps<typeof Headless.TimeInput>;

export type TimeInputProps = Loose<HeadlessTimeInputProps> & {
  /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
  size?: ControlSize | undefined;
};

/**
 * The box with every part (its look is DateInput's, date-input.css, by `data-size`); `children` as a function of the state renders them yourself.
 *
 * On ui-sdk: a time of day typed part by part, on the clock of its locale (24 h in most,
 * 12 h with AM/PM in American English; `hourCycle` sets it). Works as DateInput does.
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Opens at</FieldLabel>
 *   <TimeInput name="opens" defaultValue="09:00" min="08:00" max="20:00" />
 * </Field>
 * ```
 *
 * The value is a 24-hour time (`'14:30'`, with `granularity="second"` `'14:30:15'`),
 * `null` until every part holds something. An empty part reads as "Empty", or a segment's
 * `emptyText`; the clock is `locale`'s (see DateInput); ui-sdk's
 * message for a half-typed time is English (`customError`), as DateInput's.
 */
export function TimeInput({ locale, size = 'md', children, ...props }: TimeInputProps) {
  const language = useLocale(locale);

  return (
    <Headless.TimeInput {...defined(props)} locale={language} data-size={size}>
      {children ??
        (({ segments }) =>
          segments.map((segment) => <TimeInputSegment key={segment.key} segment={segment} />))}
    </Headless.TimeInput>
  );
}

type HeadlessSegmentProps = ComponentProps<typeof Headless.TimeInputSegment>;

export type TimeInputSegmentProps = Loose<Omit<HeadlessSegmentProps, 'segment'>> &
  Pick<HeadlessSegmentProps, 'segment'> & {
    /** What a screen reader hears for the part while it is empty; ui-sdk's "Empty" by default. */
    emptyText?: string | undefined;
  };

/** One part, from the root's `segments`: an input, or the colon between two of them. */
export function TimeInputSegment({ emptyText, ...props }: TimeInputSegmentProps) {
  return (
    <Headless.TimeInputSegment
      {...(emptyText ? segmentRender(props.segment, emptyText) : {})}
      {...defined(props)}
    />
  );
}
