import { renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import { withLook } from '#/sdk/look.js';
import type { Loose } from '#/sdk/loose.js';
import type { Look } from '#/variants/variant-of.js';

/** An anchor's props and `render`, each also taking an explicit `undefined`. */
type TextLinkProps = Loose<PartProps<'a'>> & Look<'text-link'>;

/**
 * A text link: "Forgot password?", "Back to sign in". The kit knows no router, so an app's
 * link goes in `render`: `<TextLink render={<Link href="/sign-in" />}>`. Underlined in a run
 * of text, so it doesn't stand apart by colour alone; `variant="hover"` for one that stands
 * on its own. Its look is the app's CSS, by `data-variant`; its attributes are written
 * last, so as another part's element (a trigger's) it keeps its own look.
 */
export function TextLink({ render, ...rest }: TextLinkProps) {
  return renderElement('a', { ...withLook('text-link', rest), 'data-slot': 'text-link' }, render);
}
