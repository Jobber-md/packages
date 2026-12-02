import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import type { JSX } from 'react';

import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { rowListStyles } from './row-list.styles.js';

/*
 * A list of rows, part by part: a list of tests, materials, people, results in a card or a page. No hooks, so server
 * components render it.
 *
 *   <RowList>
 *     <Row>
 *       <RowMedia>
 *         <IconTile size="sm" variant="soft" tone="primary"><BookIcon /></IconTile>
 *       </RowMedia>
 *       <RowBody>
 *         <RowTitle>Tariffs</RowTitle>
 *         <RowMeta>Article · read</RowMeta>
 *       </RowBody>
 *       <RowEnd><Badge>Required</Badge></RowEnd>
 *     </Row>
 *   </RowList>
 *
 * The list is a `<ul>` and each row an `<li>`; `render` gives either another element
 * (`<RowList render={<ol />}>`, `<Row render={<div />}>` in a list that isn't one). A row that
 * opens a page keeps its `<li>` and makes its title the link: `<RowTitle><LinkOverlayLink
 * focus="row" render={<Link href="…" />}>…</LinkOverlayLink></RowTitle>` (@jobber-space/components/link-overlay).
 * The link covers the row, which then highlights under the pointer, and the row's own buttons and
 * links stay pressable above it; a screen reader reads the row as its content and one link.
 *
 * `appearance="divided"` draws rules between the rows and pads them to the edge: the list in a
 * `<Card size="flush">` or a `TableFrame`. The default, `plain`, sits on a card's padding.
 */

const styles = rowListStyles();

/** A part's props: its element's, `render`, each also taking an explicit `undefined`. */
type RowPartProps<Tag extends keyof JSX.IntrinsicElements> = Loose<PartProps<Tag>>;

export type RowListProps = RowPartProps<'ul'> & VariantProps<typeof rowListStyles>;

export function RowList({ appearance = 'plain', className, render, ...props }: RowListProps) {
  return renderElement(
    'ul',
    mergeProps({ 'data-slot': 'row-list', 'data-appearance': appearance }, props, {
      className: mergeClass(styles.root({ appearance }), className),
    }),
    render,
  );
}

export function Row({ className, render, ...props }: RowPartProps<'li'>) {
  return renderElement(
    'li',
    mergeProps({ 'data-slot': 'row' }, props, {
      className: mergeClass(styles.row(), className),
    }),
    render,
  );
}

/** What the row is about, at its start: an IconTile, an Avatar. */
export function RowMedia({ className, render, ...props }: RowPartProps<'span'>) {
  return renderElement(
    'span',
    mergeProps({ 'data-slot': 'row-media' }, props, {
      className: mergeClass(styles.media(), className),
    }),
    render,
  );
}

/** The title and the facts under it; takes the row's free width. */
export function RowBody({ className, render, ...props }: RowPartProps<'div'>) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'row-body' }, props, {
      className: mergeClass(styles.body(), className),
    }),
    render,
  );
}

/** The row's name, up to two lines; a heading through `render={<h3 />}`. */
export function RowTitle({ className, render, ...props }: RowPartProps<'span'>) {
  return renderElement(
    'span',
    mergeProps({ 'data-slot': 'row-title' }, props, {
      className: mergeClass(styles.title(), className),
    }),
    render,
  );
}

/** A line of small facts under the title: a date, a status, a count. */
export function RowMeta({ className, render, ...props }: RowPartProps<'span'>) {
  return renderElement(
    'span',
    mergeProps({ 'data-slot': 'row-meta' }, props, {
      className: mergeClass(styles.meta(), className),
    }),
    render,
  );
}

/** The row's end: a badge, a figure, a menu, an arrow. */
export function RowEnd({ className, render, ...props }: RowPartProps<'div'>) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'row-end' }, props, {
      className: mergeClass(styles.end(), className),
    }),
    render,
  );
}
