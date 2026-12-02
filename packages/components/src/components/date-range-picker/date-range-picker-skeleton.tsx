import { ControlSkeleton } from '#/components/skeleton/control-skeleton.js';
import type { ControlSkeletonProps } from '#/components/skeleton/control-skeleton.js';

export type DateRangePickerSkeletonProps = ControlSkeletonProps;

/** A date range picker while it loads: its trigger, full width, the same `size`. */
export function DateRangePickerSkeleton(props: DateRangePickerSkeletonProps) {
  return <ControlSkeleton data-slot="date-range-picker-skeleton" {...props} />;
}
