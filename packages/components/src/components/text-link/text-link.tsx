import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { textLinkStyles } from './text-link.styles.js';

/** An anchor's props and `render`, each also taking an explicit `undefined`. */
type TextLinkProps = Loose<PartProps<'a'>> & VariantProps<typeof textLinkStyles>;

/**
 * A text link: "Forgot password?", "Back to sign in". The kit knows no router, so an app's
 * link goes in `render`: `<TextLink render={<Link href="/sign-in" />}>`. Underlined in a run
 * of text, so it doesn't stand apart by colour alone; `underline="hover"` for one that stands
 * on its own.
 */
export function TextLink({ underline, className, render, ...rest }: TextLinkProps) {
  return renderElement(
    'a',
    mergeProps({ 'data-slot': 'text-link' }, rest, {
      className: mergeClass(textLinkStyles({ underline }), className),
    }),
    render,
  );
}
