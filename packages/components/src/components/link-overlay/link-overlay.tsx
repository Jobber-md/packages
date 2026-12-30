import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import type { Given, Loose } from '#/sdk/loose.js';

import type { LinkOverlayVariant } from './link-overlay-variants.js';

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
 * `variant="text"`, a list's with `variant="row"`.
 *
 * Its look is CSS (link-overlay.css). The root's goes by `data-link-overlay`, not by its slot:
 * rendered as another part (`render={<Card />}`), the element keeps that part's slot and look.
 */
export function LinkOverlay({ render, ...rest }: LinkOverlayProps) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'link-overlay' }, rest, { 'data-link-overlay': '' }),
    render,
  );
}

type LinkOverlayLinkProps = Loose<PartProps<'a'>> & {
  /** Where keyboard focus shows: around the card without one, inside the `row`, on the `text`. */
  variant?: Given<LinkOverlayVariant>;
};

export function LinkOverlayLink({ variant, render, ...rest }: LinkOverlayLinkProps) {
  return renderElement(
    'a',
    mergeProps({ 'data-slot': 'link-overlay-link' }, rest, { 'data-variant': variant }),
    render,
  );
}
