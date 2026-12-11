import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import type { Loose } from '#/sdk/loose.js';

import type { TextLinkUnderline } from './text-link-variants.js';

/** An anchor's props and `render`, each also taking an explicit `undefined`. */
type TextLinkProps = Loose<PartProps<'a'>> & {
  /** Underlined always (the default, in a run of text) or on hover (on its own line). */
  underline?: TextLinkUnderline | undefined;
};

/**
 * A text link: "Forgot password?", "Back to sign in". The kit knows no router, so an app's
 * link goes in `render`: `<TextLink render={<Link href="/sign-in" />}>`. Underlined in a run
 * of text, so it doesn't stand apart by colour alone; `underline="hover"` for one that stands
 * on its own. Its look is CSS (text-link.css), by `data-underline`; its attributes are written
 * last, so as another part's element (a trigger's) it keeps its own look.
 */
export function TextLink({ underline = 'always', render, ...rest }: TextLinkProps) {
  return renderElement(
    'a',
    mergeProps(rest, { 'data-slot': 'text-link', 'data-underline': underline }),
    render,
  );
}
