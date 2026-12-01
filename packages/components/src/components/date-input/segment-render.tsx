import type { DateInputSegmentData } from '@ui-sdk/react/date-input';

/**
 * The `render` of a part you type in, so an empty one says the caller's text: ui-sdk reads
 * it as "Empty" (`aria-valuetext`), and a prop of ours can't override that, since a part's own
 * attributes come after the caller's. The text between parts keeps ui-sdk's span. Spread
 * the result on a DateInputSegment or TimeInputSegment.
 */
export function segmentRender(segment: DateInputSegmentData, emptyText: string) {
  if (!segment.editable) {
    return {};
  }

  return {
    render: (attrs: Record<string, unknown>, state: { empty: boolean }) => (
      <input
        {...attrs}
        // What ui-sdk gives it already; said here too, for the linter.
        role="spinbutton"
        aria-valuetext={state.empty ? emptyText : (attrs['aria-valuetext'] as string | undefined)}
      />
    ),
  };
}
