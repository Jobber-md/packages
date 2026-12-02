import { LoaderCircleIcon } from 'lucide-react';
import type { LucideProps } from 'lucide-react';

import { cn } from '#/utils/cn.js';

import { spinnerStyles } from './spinner.styles.js';

/** Work in progress, decorative: the text beside it, or the button's state, says what is happening. */
export function Spinner({ className, ...props }: LucideProps) {
  return (
    <LoaderCircleIcon
      data-slot="spinner"
      aria-hidden
      className={cn(spinnerStyles(), className)}
      {...props}
    />
  );
}
