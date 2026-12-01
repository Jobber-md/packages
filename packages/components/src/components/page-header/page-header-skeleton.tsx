import { TextSkeleton } from '#/components/skeleton/text-skeleton.js';
import { cn } from '#/utils/cn.js';

import { pageHeaderStyles } from './page-header.styles.js';

const styles = pageHeaderStyles();

/** A page header while it loads: the title's line, and the description's when it has one. */
export function PageHeaderSkeleton({
  description = false,
  className,
}: {
  description?: boolean;
  className?: string;
}) {
  return (
    <div data-slot="page-header-skeleton" className={cn(styles.root(), className)} aria-hidden>
      <TextSkeleton size="heading-1" className="col-start-1 w-64 max-w-full" />
      {description ? <TextSkeleton size="sm" className="col-start-1 mt-1 w-96 max-w-full" /> : null}
    </div>
  );
}
