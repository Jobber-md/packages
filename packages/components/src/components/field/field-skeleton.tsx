import type { ComponentProps } from 'react';

import { ControlSkeleton } from '#/components/skeleton/control-skeleton.js';
import type { ControlSkeletonSize } from '#/components/skeleton/skeleton-variants.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';
import { cn } from '#/utils/cn.js';

import { fieldStyles } from './field.styles.js';

const styles = fieldStyles();

export interface FieldSkeletonProps extends ComponentProps<'div'> {
  /** The control's height: md by default. */
  size?: ControlSkeletonSize | undefined;
  /** Reserve the description line under the control. */
  description?: boolean;
}

/** A field while it loads: the label line, the control and, optionally, the description line. */
export function FieldSkeleton({
  size,
  description = false,
  className,
  ...props
}: FieldSkeletonProps) {
  return (
    <div data-slot="field-skeleton" aria-hidden className={cn(styles.root(), className)} {...props}>
      <TextSkeleton size="sm" className="w-24" />
      <ControlSkeleton size={size} />
      {description ? <TextSkeleton size="sm" className="w-48" /> : null}
    </div>
  );
}
