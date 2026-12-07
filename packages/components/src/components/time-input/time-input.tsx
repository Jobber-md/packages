'use client';

import * as Sdk from '@ui-sdk/react/time-input';
import type { ComponentProps } from 'react';

import { segmentRender } from '#/components/date-input/segment-render.js';
import { useLocale } from '#/components/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { ControlSize } from '#/styles/recipes.js';
import { mergeClass } from '#/utils/cn.js';

import { timeInputStyles } from './time-input.styles.js';

export { createTimeInputController } from '@ui-sdk/react/time-input';
export type {
  HourCycle,
  TimeInputController,
  TimeInputGranularity,
} from '@ui-sdk/react/time-input';

const styles = timeInputStyles();

type SdkTimeInputProps = ComponentProps<typeof Sdk.TimeInput>;

export type TimeInputProps = Loose<SdkTimeInputProps> & {
  /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
  size?: ControlSize | undefined;
};

/**
 * The box with every part; `children` as a function of the state renders them yourself.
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
export function TimeInput({ locale, size, className, children, ...props }: TimeInputProps) {
  const language = useLocale(locale);

  return (
    <Sdk.TimeInput
      {...defined(props)}
      locale={language}
      className={mergeClass(styles.root({ size }), className)}
    >
      {children ??
        (({ segments }) =>
          segments.map((segment) => <TimeInputSegment key={segment.key} segment={segment} />))}
    </Sdk.TimeInput>
  );
}

type SdkSegmentProps = ComponentProps<typeof Sdk.TimeInputSegment>;

export type TimeInputSegmentProps = Loose<Omit<SdkSegmentProps, 'segment'>> &
  Pick<SdkSegmentProps, 'segment'> & {
    /** What a screen reader hears for the part while it is empty; ui-sdk's "Empty" by default. */
    emptyText?: string | undefined;
  };

/** One part, from the root's `segments`: an input, or the colon between two of them. */
export function TimeInputSegment({ className, emptyText, ...props }: TimeInputSegmentProps) {
  return (
    <Sdk.TimeInputSegment
      {...(emptyText ? segmentRender(props.segment, emptyText) : {})}
      {...defined(props)}
      className={mergeClass(styles.segment(), className)}
    />
  );
}
