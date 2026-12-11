import type { ComponentProps } from 'react';

import { ControlSkeleton } from '#/components/skeleton/control-skeleton.js';
import type { ControlSkeletonSize } from '#/components/skeleton/skeleton-variants.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';

export interface FieldSkeletonProps extends ComponentProps<'div'> {
  /** The control's height: md by default. */
  size?: ControlSkeletonSize | undefined;
  /** Reserve the description line under the label, where FieldContent puts it. */
  description?: boolean;
}

/**
 * A vertical field while it loads, as tall as the field: the label's line and, optionally, the
 * description's, in FieldContent's column, then the control (field.css).
 */
export function FieldSkeleton({ size, description = false, ...props }: FieldSkeletonProps) {
  return (
    <div data-slot="field-skeleton" aria-hidden {...props}>
      <div data-slot="field-skeleton-content">
        <TextSkeleton size="text-sm" />
        {description ? <TextSkeleton size="text-sm" /> : null}
      </div>
      <ControlSkeleton size={size} />
    </div>
  );
}
