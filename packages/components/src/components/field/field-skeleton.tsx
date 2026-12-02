import type { ComponentProps } from 'react';

import { ControlSkeleton } from '#/components/skeleton/control-skeleton.js';
import type { controlSizeStyles } from '#/components/skeleton/skeleton.styles.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';
import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { fieldStyles } from './field.styles.js';

export interface FieldSkeletonProps
  extends ComponentProps<'div'>, VariantProps<typeof controlSizeStyles> {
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
    <div
      data-slot="field-skeleton"
      aria-hidden
      className={cn(fieldStyles().root(), className)}
      {...props}
    >
      <TextSkeleton size="sm" className="w-24" />
      <ControlSkeleton size={size} />
      {description ? <TextSkeleton size="sm" className="w-48" /> : null}
    </div>
  );
}
