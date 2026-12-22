import type { ComponentProps } from 'react';

/**
 * Work in progress, decorative: the text beside it, or the button's state, says what is happening.
 * An empty `<svg>`, so whatever sizes the icons beside it sizes it too; its look is CSS
 * (spinner.css), the arc as well as its turning, and a drawing of one's own goes inside it.
 */
export function Spinner(props: ComponentProps<'svg'>) {
  return <svg data-slot="spinner" width="24" height="24" aria-hidden {...props} />;
}
