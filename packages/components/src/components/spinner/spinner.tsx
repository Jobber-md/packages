import { LoaderCircleIcon } from 'lucide-react';
import type { LucideProps } from 'lucide-react';

/**
 * Work in progress, decorative: the text beside it, or the button's state, says what is happening.
 * Its look is CSS (spinner.css).
 */
export function Spinner(props: LucideProps) {
  return <LoaderCircleIcon data-slot="spinner" aria-hidden {...props} />;
}
