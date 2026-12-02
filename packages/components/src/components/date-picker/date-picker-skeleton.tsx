import { ControlSkeleton } from '#/components/skeleton/control-skeleton.js';
import type { ControlSkeletonProps } from '#/components/skeleton/control-skeleton.js';

export type DatePickerSkeletonProps = ControlSkeletonProps;

/** A date picker while it loads: its trigger, full width, the same `size`. */
export function DatePickerSkeleton(props: DatePickerSkeletonProps) {
  return <ControlSkeleton data-slot="date-picker-skeleton" {...props} />;
}
