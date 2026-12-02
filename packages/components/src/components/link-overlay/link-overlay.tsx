import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { linkOverlayStyles } from './link-overlay.styles.js';

const styles = linkOverlayStyles();

type LinkOverlayProps = Loose<PartProps<'div'>>;

/**
 * A card or a row that opens a page wherever it's pressed, while the buttons inside it stay
 * their own. The page's link is one real link, its title, so a screen reader reads the card
 * as its content plus one link, not one long link; its ::after stretches over the root.
 * The kit knows no router, so the app's link goes in `render`, as the card does when it is
 * one of the kit's:
 *
 * ```tsx
 * <LinkOverlay render={<Card />} className="gap-3 p-5">
 *   <CardTitle>
 *     <LinkOverlayLink render={<Link href="/tests/1" />}>Returns</LinkOverlayLink>
 *   </CardTitle>
 *   <Menu presentation="auto">…</Menu>  // pressable above the link
 * </LinkOverlay>
 * ```
 *
 * A row that is `relative` already and lifts what is pressable in it itself takes the link
 * alone: a table's (`TableRow`, a cell's `kind` lifts the checkbox and the menu) with
 * `focus="text"`, a list's with `focus="row"`.
 */
export function LinkOverlay({ className, render, ...rest }: LinkOverlayProps) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'link-overlay' }, rest, {
      className: mergeClass(styles.root(), className),
    }),
    render,
  );
}

type LinkOverlayLinkProps = Loose<PartProps<'a'>> & VariantProps<typeof linkOverlayStyles>;

export function LinkOverlayLink({ focus, className, render, ...rest }: LinkOverlayLinkProps) {
  return renderElement(
    'a',
    mergeProps({ 'data-slot': 'link-overlay-link' }, rest, {
      className: mergeClass(styles.link({ focus }), className),
    }),
    render,
  );
}
