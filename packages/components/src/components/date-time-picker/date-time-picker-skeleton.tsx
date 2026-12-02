import { ControlSkeleton } from '#/components/skeleton/control-skeleton.js';
import type { ControlSkeletonProps } from '#/components/skeleton/control-skeleton.js';

export type DateTimePickerSkeletonProps = ControlSkeletonProps;

/** A date-and-time picker while it loads: its trigger, full width, the same `size`. */
export function DateTimePickerSkeleton(props: DateTimePickerSkeletonProps) {
  return <ControlSkeleton data-slot="date-time-picker-skeleton" {...props} />;
}
