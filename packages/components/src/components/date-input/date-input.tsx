'use client';

import * as Sdk from '@ui-sdk/react/date-input';
import type { ComponentProps } from 'react';

import { useLocale } from '#/components/locale/locale.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import type { ControlSize } from '#/styles/recipes.js';
import { mergeClass } from '#/utils/cn.js';

import { dateInputStyles } from './date-input.styles.js';
import { segmentRender } from './segment-render.js';

export { createDateInputController } from '@ui-sdk/react/date-input';
export type {
  DateInputController,
  DateInputGranularity,
  DateMatchers,
  HourCycle,
} from '@ui-sdk/react/date-input';

const styles = dateInputStyles();

type SdkDateInputProps = ComponentProps<typeof Sdk.DateInput>;

export type DateInputProps = Loose<SdkDateInputProps> & {
  /** The field's height: sm 32, md 36 (the default), lg 40, xl 44 px by --density, as a button's. */
  size?: ControlSize | undefined;
};

/**
 * The box with every part; `children` as a function of the state renders them yourself.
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
export function DateInput({ locale, size, className, children, ...props }: DateInputProps) {
  const language = useLocale(locale);

  return (
    <Sdk.DateInput
      {...defined(props)}
      locale={language}
      className={mergeClass(styles.root({ size }), className)}
    >
      {children ??
        (({ segments }) =>
          segments.map((segment) => <DateInputSegment key={segment.key} segment={segment} />))}
    </Sdk.DateInput>
  );
}

type SdkSegmentProps = ComponentProps<typeof Sdk.DateInputSegment>;

export type DateInputSegmentProps = Loose<Omit<SdkSegmentProps, 'segment'>> &
  Pick<SdkSegmentProps, 'segment'> & {
    /** What a screen reader hears for the part while it is empty; ui-sdk's "Empty" by default. */
    emptyText?: string | undefined;
  };

/** One part, from the root's `segments`: an input, or the text between two of them. */
export function DateInputSegment({ className, emptyText, ...props }: DateInputSegmentProps) {
  return (
    <Sdk.DateInputSegment
      {...(emptyText ? segmentRender(props.segment, emptyText) : {})}
      {...defined(props)}
      className={mergeClass(styles.segment(), className)}
    />
  );
}
