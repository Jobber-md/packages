'use client';

import * as Headless from '@ui-sdk/react/date-input';
import type { ComponentProps } from 'react';

import type { ControlSize } from '#/components/input/control-size.js';
import { useLocale } from '#/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import { segmentRender } from './segment-render.js';

export { createDateInputController } from '@ui-sdk/react/date-input';
export type {
  DateInputController,
  DateInputGranularity,
  DateMatchers,
  HourCycle,
} from '@ui-sdk/react/date-input';

type HeadlessDateInputProps = ComponentProps<typeof Headless.DateInput>;

export type DateInputProps = Loose<HeadlessDateInputProps> & {
  /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
  size?: ControlSize | undefined;
};

/**
 * The box with every part (its look is date-input.css, by `data-size`); `children` as a function of the state renders them yourself.
 *
 * On ui-sdk: a date typed part by part (day, month, year), in the order and with the
 * separators of the page's language, as a native date input would. Digits fill a part and
 * move on, ↑ ↓ step it, Page Up / Down step more, a pasted date fills them all.
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Start date</FieldLabel>
 *   <DateInput name="start" defaultValue="2026-11-02" min="2026-01-01" />
 *   <FieldError match="customError">Enter a start date.</FieldError>
 * </Field>
 * ```
 *
 * The value is an ISO date (`'2026-11-02'`; with `granularity="minute"` a local date and
 * time, `'2026-11-02T14:30'`), `null` until every part holds something. The language is
 * `locale` (`en-GB` for day before month in English), else the LocaleProvider's, so the
 * server renders the parts in its order too; without either, the page's `lang` once it is
 * interactive. An empty part reads as "Empty", or a segment's `emptyText`.
 * ui-sdk's own messages for a half-typed or unavailable date are English (`customError`):
 * a FieldError for them takes the app's text with `match="customError"`.
 */
export function DateInput({ locale, size = 'md', children, ...props }: DateInputProps) {
  const language = useLocale(locale);

  return (
    <Headless.DateInput {...defined(props)} locale={language} data-size={size}>
      {children ??
        (({ segments }) =>
          segments.map((segment) => <DateInputSegment key={segment.key} segment={segment} />))}
    </Headless.DateInput>
  );
}

type HeadlessSegmentProps = ComponentProps<typeof Headless.DateInputSegment>;

export type DateInputSegmentProps = Loose<Omit<HeadlessSegmentProps, 'segment'>> &
  Pick<HeadlessSegmentProps, 'segment'> & {
    /** What a screen reader hears for the part while it is empty; ui-sdk's "Empty" by default. */
    emptyText?: string | undefined;
  };

/** One part, from the root's `segments`: an input, or the text between two of them. */
export function DateInputSegment({ emptyText, ...props }: DateInputSegmentProps) {
  return (
    <Headless.DateInputSegment
      {...(emptyText ? segmentRender(props.segment, emptyText) : {})}
      {...defined(props)}
    />
  );
}
