import type { ComponentProps, ReactNode } from 'react';

import { withLook } from '#/sdk/look.js';
import type { Look } from '#/variants/variant-of.js';

export interface SkipNavProps extends ComponentProps<'a'>, Look<'skip-nav'> {
  /** The fragment of the page's main content, `#content`: give that element the id and `tabIndex={-1}`. */
  href: `#${string}`;
  /** What it says, "Skip to content" by default: an app in another language passes its own. */
  children?: ReactNode | undefined;
}

/**
 * "Skip to content": the page's first stop for Tab, before the sidebar and the header,
 * hidden until it has the focus. A plain fragment link, so it works before hydration:
 * the browser scrolls to the target and focuses it (with `tabIndex={-1}`), and the next
 * Tab goes on from there. ui-sdk has no part for it.
 *
 * ```tsx
 * <SkipNav href="#content" />
 * …
 * <main id="content" tabIndex={-1}>…</main>
 * ```
 *
 * Its look is the app's CSS.
 */
export function SkipNav({ children = 'Skip to content', ...props }: SkipNavProps) {
  return (
    <a data-slot="skip-nav" {...withLook('skip-nav', props)}>
      {children}
    </a>
  );
}
