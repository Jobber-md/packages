import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { JSX } from 'react';

import type { Given, Loose } from '#/sdk/loose.js';

import type { CardLayout, CardSize, CardTitleSize, CardVariant } from './card-variants.js';

/** A part's props: its element's, `render`, each also taking an explicit `undefined`. */
type CardPartProps<Tag extends keyof JSX.IntrinsicElements> = Loose<PartProps<Tag>>;

export type CardProps = CardPartProps<'section'> & {
  /** A white panel lifted by a shadow without one or no frame at all (`plain`). */
  variant?: Given<CardVariant>;
  /** Its padding and the gap between its parts: p-5 without one. */
  size?: Given<CardSize>;
  /** A rule between its children, no gap: rows in a flush card. */
  divided?: boolean | undefined;
  /** Its header and footer at the start without one, or in the middle (`centered`). */
  layout?: Given<CardLayout>;
};

/**
 * A card, part by part: the frame around content that is there (data, a form, a list) and
 * its sections. No hooks, so server components render it. A message in place of content (an
 * empty list, nothing found, no access, an error, "check your email") is an Empty, never a
 * Card built to look like one; a Card only to frame an Empty isn't one either
 *. Card's parts go only in a Card (`jobber-space/no-mixed-parts`).
 *
 * ```tsx
 * <Card>
 *   <CardHeader>
 *     <CardTitle>…</CardTitle>
 *     <CardDescription>…</CardDescription>
 *   </CardHeader>
 *   <CardContent>…</CardContent>
 *   <CardFooter>…</CardFooter>
 * </Card>
 * ```
 *
 * Each part renders its own element (the card a `<section>`) or the one given as `render`,
 * with the part's props and children merged into it: `<Card render={<li />}>` in a list,
 * `<Card render={<Link href="…" />}>` for a card that opens a page. Its look is CSS (card.css),
 * by `data-variant`, `data-size`, `data-divided` and `data-layout`, so it goes on any element
 * through the part, and a `className` of the app's sits above it.
 *
 * `size` is the card's scale, its padding and the gap between its parts at once: `sm` (p-4),
 * p-5 without a size, `lg` (p-6, p-5 on a phone) and `flush` (none, the content clipped to
 * the corners: a table, rows, a picture). A card's padding or gap isn't set by hand
 * (`jobber-space/card-size`). `divided` draws a rule between its children: `<Card size="flush" divided
 * render={<ul />}>` is a list of rows. `<Card variant="plain">` is a section with no frame: the
 * size sets its gap only.
 *
 * ```tsx
 * <Card aria-labelledby="tests">
 *   <CardHeader>
 *     <CardTitle level={2} id="tests">
 *       Tests <CardCount>3</CardCount>
 *     </CardTitle>
 *     <CardAction>
 *       <Link href="/tests">All</Link>
 *     </CardAction>
 *   </CardHeader>
 *   …
 * </Card>
 * ```
 *
 * `<Card variant="plain" layout="centered">` puts its header and footer in the middle: a step
 * of the sign-in pages with its form; `<CardTitle level={1} size="lg">` is a page's own heading
 * on a card.
 */
export function Card({ variant, layout, size, divided = false, render, ...props }: CardProps) {
  return renderElement(
    'section',
    // The card's own attributes last: drawn as another part's element (`<LinkOverlay
    // render={<Card />}>`, a SortableGroup's), the element keeps the card's slot and look.
    // A variant it isn't given is written as none, or the other part's would stay.
    {
      ...props,
      'data-slot': 'card',
      'data-variant': variant,
      'data-size': size,
      'data-layout': layout,
      ...(divided && { 'data-divided': '' }),
    },
    render,
  );
}

export function CardHeader({ render, ...props }: CardPartProps<'header'>) {
  return renderElement('header', mergeProps(props, { 'data-slot': 'card-header' }), render);
}

export type CardTitleProps = CardPartProps<'h3'> & {
  /** A section's heading in the theme without one, or a page's own (`lg`, the auth pages' `<h1>`). */
  size?: Given<CardTitleSize>;
  /** The heading level in the page's outline; the look stays the same. Default 3. */
  level?: 1 | 2 | 3 | 4 | undefined;
};

export function CardTitle({ level = 3, size, render, ...props }: CardTitleProps) {
  return renderElement(
    `h${level}`,
    mergeProps({ 'data-size': size }, props, { 'data-slot': 'card-title' }),
    render,
  );
}

/** The end of the header, beside the title and its description: a link to all, a button, a menu. */
export function CardAction({ render, ...props }: CardPartProps<'div'>) {
  return renderElement('div', mergeProps(props, { 'data-slot': 'card-action' }), render);
}

/** The number of items beside a group's title, inside its CardTitle. */
export function CardCount({ render, ...props }: CardPartProps<'span'>) {
  return renderElement('span', mergeProps(props, { 'data-slot': 'card-count' }), render);
}

export function CardDescription({ render, ...props }: CardPartProps<'p'>) {
  return renderElement('p', mergeProps(props, { 'data-slot': 'card-description' }), render);
}

export function CardContent({ render, ...props }: CardPartProps<'div'>) {
  return renderElement('div', mergeProps(props, { 'data-slot': 'card-content' }), render);
}

export function CardFooter({ render, ...props }: CardPartProps<'footer'>) {
  return renderElement('footer', mergeProps(props, { 'data-slot': 'card-footer' }), render);
}
