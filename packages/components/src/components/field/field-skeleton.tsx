import type { ComponentProps } from 'react';

import { ControlSkeleton } from '#/components/skeleton/control-skeleton.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';
import type { Look } from '#/variants/variant-of.js';

export interface FieldSkeletonProps extends ComponentProps<'div'> {
  /** The control's height, as the control's own `size`. */
  size?: Look<'control-skeleton'>['size'];
  /** Reserve the description line under the label, where FieldContent puts it. */
  description?: boolean;
}

/**
 * A vertical field while it loads, as tall as the field: the label's line and, optionally, the
 * description's, in FieldContent's column, then the control. The lines' height is the app's CSS's.
 */
export function FieldSkeleton({ size, description = false, ...props }: FieldSkeletonProps) {
  return (
    <div data-slot="field-skeleton" aria-hidden {...props}>
      <div data-slot="field-skeleton-content">
        <TextSkeleton />
        {description ? <TextSkeleton /> : null}
      </div>
      <ControlSkeleton size={size} />
    </div>
  );
}
