import type { ComponentProps } from 'react';

import { ControlSkeleton } from '#/components/skeleton/control-skeleton.js';
import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';
import { splitLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

export interface FieldSkeletonProps extends ComponentProps<'div'>, Look<'control-skeleton'> {
  /** Reserve the description line under the label, where FieldContent puts it. */
  description?: boolean;
}

/**
 * A vertical field while it loads, as tall as the field: the label's line and, optionally, the
 * description's, in FieldContent's column, then the control, which the look is for. The lines' height is the app's CSS's.
 */
export function FieldSkeleton({ description = false, ...props }: FieldSkeletonProps) {
  const [look, rest] = splitLook('control-skeleton', props);

  return (
    <div data-slot="field-skeleton" aria-hidden {...rest}>
      <div data-slot="field-skeleton-content">
        <TextSkeleton />
        {description ? <TextSkeleton /> : null}
      </div>
      <ControlSkeleton {...look} />
    </div>
  );
}
