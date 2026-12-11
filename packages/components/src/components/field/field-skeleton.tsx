import type { ComponentProps } from 'react';

import { ControlSkeleton } from '#/components/skeleton/control-skeleton.js';
import type { ControlSkeletonSize } from '#/components/skeleton/skeleton-variants.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';

export interface FieldSkeletonProps extends ComponentProps<'div'> {
  /** The control's height: md by default. */
  size?: ControlSkeletonSize | undefined;
  /** Reserve the description line under the control. */
  description?: boolean;
}

/**
 * A field while it loads: the label line, the control and, optionally, the description line, in
 * a vertical field's column (field.css).
 */
export function FieldSkeleton({ size, description = false, ...props }: FieldSkeletonProps) {
  return (
    <div data-slot="field-skeleton" aria-hidden {...props}>
      <TextSkeleton size="sm" className="w-24" />
      <ControlSkeleton size={size} />
      {description ? <TextSkeleton size="sm" className="w-48" /> : null}
    </div>
  );
}
