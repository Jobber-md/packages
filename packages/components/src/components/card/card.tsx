import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { JSX } from 'react';

import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { cardStyles } from './card.styles.js';

/*
 * A card, part by part: the frame around content that is there (data, a form, a list) and
 * its sections. No hooks, so server components render it. A message in place of content (an
 * empty list, nothing found, no access, an error, "check your email") is an Empty, never a
 * Card built to look like one; a Card only to frame an Empty isn't one either
 *. Card's parts go only in a Card (`jobber-space/no-mixed-parts`).
 *
 *   <Card>
 *     <CardHeader>
 *       <CardTitle>…</CardTitle>
 *       <CardDescription>…</CardDescription>
 *     </CardHeader>
 *     <CardContent>…</CardContent>
 *     <CardFooter>…</CardFooter>
 *   </Card>
 *
 * Each part renders its own element (the card a `<section>`) or the one given as `render`,
 * with the part's props, classes and children merged into it: `<Card render={<li />}>` in a
 * list, `<Card render={<Link href="…" />}>` for a card that opens a page. So the card's look
 * goes on any element through the part, not through `cardStyles()` by hand.
 *
 * `size` is the card's scale, its padding and the gap between its parts at once: `sm` (p-4),
 * `md` (p-5, the default), `lg` (p-6, `md` on a phone) and `flush` (none, the content clipped to
 * the corners: a table, rows, a picture). A card's padding or gap isn't set by hand
 * (`jobber-space/card-size`). `divided` draws a rule between its children: `<Card size="flush" divided
 * render={<ul />}>` is a list of rows. `<Card appearance="plain">` is a section with no frame: the
 * size sets its gap only.
 *
 *   <Card aria-labelledby="tests">
 *     <CardHeader>
 *       <CardTitle level={2} id="tests">
 *         Tests <CardCount>3</CardCount>
 *       </CardTitle>
 *       <CardAction>
 *         <Link href="/tests">All</Link>
 *       </CardAction>
 *     </CardHeader>
 *     …
 *   </Card>
 *
 * `<Card appearance="plain" align="center">` puts its header and footer in the middle: a step
 * of the sign-in pages with its form; `<CardTitle level={1} size="lg">` is a page's own heading
 * on a card.
 */

const styles = cardStyles();

/** A part's props: its element's, `render`, each also taking an explicit `undefined`. */
type CardPartProps<Tag extends keyof JSX.IntrinsicElements> = Loose<PartProps<Tag>>;

export type CardProps = CardPartProps<'section'> &
  Pick<VariantProps<typeof cardStyles>, 'appearance' | 'align' | 'size' | 'divided'>;

export function Card({ appearance, align, size, divided, className, render, ...props }: CardProps) {
  return renderElement(
    'section',
    mergeProps({ 'data-slot': 'card' }, props, {
      className: mergeClass(cardStyles({ appearance, align, size, divided }).root(), className),
    }),
    render,
  );
}

export function CardHeader({ className, render, ...props }: CardPartProps<'header'>) {
  return renderElement(
    'header',
    mergeProps({ 'data-slot': 'card-header' }, props, {
      className: mergeClass(styles.header(), className),
    }),
    render,
  );
}

export type CardTitleProps = CardPartProps<'h3'> & {
  /** A section's heading (`md`) or a page's own (`lg`, the auth pages' `<h1>`). */
  size?: VariantProps<typeof cardStyles>['heading'];
  /** The heading level in the page's outline; the look stays the same. Default 3. */
  level?: 1 | 2 | 3 | 4 | undefined;
};

export function CardTitle({ level = 3, size, className, render, ...props }: CardTitleProps) {
  return renderElement(
    `h${level}`,
    mergeProps({ 'data-slot': 'card-title' }, props, {
      className: mergeClass(cardStyles({ heading: size }).title(), className),
    }),
    render,
  );
}

/** The end of the header, beside the title and its description: a link to all, a button, a menu. */
export function CardAction({ className, render, ...props }: CardPartProps<'div'>) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'card-action' }, props, {
      className: mergeClass(styles.action(), className),
    }),
    render,
  );
}

/** The number of items beside a group's title, inside its CardTitle. */
export function CardCount({ className, render, ...props }: CardPartProps<'span'>) {
  return renderElement(
    'span',
    mergeProps({ 'data-slot': 'card-count' }, props, {
      className: mergeClass(styles.count(), className),
    }),
    render,
  );
}

export function CardDescription({ className, render, ...props }: CardPartProps<'p'>) {
  return renderElement(
    'p',
    mergeProps({ 'data-slot': 'card-description' }, props, {
      className: mergeClass(styles.description(), className),
    }),
    render,
  );
}

export function CardContent({ className, render, ...props }: CardPartProps<'div'>) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'card-content' }, props, {
      className: mergeClass(styles.content(), className),
    }),
    render,
  );
}

export function CardFooter({ className, render, ...props }: CardPartProps<'footer'>) {
  return renderElement(
    'footer',
    mergeProps({ 'data-slot': 'card-footer' }, props, {
      className: mergeClass(styles.footer(), className),
    }),
    render,
  );
}
