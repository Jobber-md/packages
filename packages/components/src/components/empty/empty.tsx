import type { ComponentProps } from 'react';

import type { EmptyAppearance, EmptyLayout, EmptySize } from './empty-variants.js';

export interface EmptyProps extends ComponentProps<'div'> {
  /** Inside a page (`section`, the default) or the page's own message (`page`). */
  size?: EmptySize | undefined;
  /** An icon on top (`centered`, the default) or one line with an action at the end (`inline`). */
  layout?: EmptyLayout | undefined;
  /** No frame (`plain`, the default) or a dashed, tinted box (`muted`). */
  appearance?: EmptyAppearance | undefined;
  /** Takes the rest of the page's height, in place of its whole content. */
  fill?: boolean | undefined;
}

/**
 * A message in place of content: an invitation, not an apology. No hooks, so
 * server and client components both render it. Card frames content that is
 * there; Empty says why there is none and what to do:
 * an empty list or section, nothing found, no access, not found, an error, a link
 * that no longer works, "check your email".
 *
 * It has no white panel of its own: it stands where the content would, in that
 * content's frame (a TableFrame, the sign-in panel, a CardContent under the card's
 * header), on the whole page (`size="page"`), or, when the content has no frame
 * (a grid of cards, a section of a page), in its own dashed `appearance="muted"`.
 * Never directly in a Card, and never with Card's parts (`jobber-space/no-mixed-parts`).
 *
 * ```tsx
 * <Empty size="page">                      // a page: 404, 403, an error
 *   <IconTile variant="soft" tone="primary" size="xl" radius="full"><FileQuestionIcon aria-hidden /></IconTile>
 *   <EmptyHeader>
 *     <EmptyTitle level={1}>…</EmptyTitle>
 *     <EmptyDescription>…</EmptyDescription>
 *   </EmptyHeader>
 *   <EmptyActions>…</EmptyActions>
 * </Empty>
 * ```
 *
 * The icon, when it has one, is the app's: an IconTile (`@jobber-space/components/icon-tile`)
 * or a picture of its own, a section that failed among working ones in `tone="danger"`.
 * No HTTP code on the screen: people don't read codes.
 *
 * ```tsx
 * <Empty layout="inline">…</Empty>     // icon beside the text, in a CardContent
 * <Empty appearance="muted">…</Empty>  // a dashed box where a grid of cards would be
 * ```
 *
 * Its look is CSS (empty.css), by the root's `data-*`, which the parts read by selector.
 */
export function Empty({
  size = 'section',
  layout = 'centered',
  appearance = 'plain',
  fill = false,
  ...props
}: EmptyProps) {
  return (
    <div
      data-slot="empty"
      data-size={size}
      data-layout={layout}
      data-appearance={appearance}
      {...(fill && { 'data-fill': '' })}
      {...props}
    />
  );
}

/**
 * An error's reference for support, under the actions: "Error code: …" with Next's digest on
 * the error page. Never an HTTP code ("404", "403"): people don't read them.
 */
export function EmptyCode(props: ComponentProps<'p'>) {
  return <p data-slot="empty-code" {...props} />;
}

export function EmptyHeader(props: ComponentProps<'div'>) {
  return <div data-slot="empty-header" {...props} />;
}

export interface EmptyTitleProps extends ComponentProps<'h3'> {
  /** The heading level in the page's outline; the look stays the same. Default 3; a page's own is 1. */
  level?: 1 | 2 | 3 | 4;
}

export function EmptyTitle({ level = 3, ...props }: EmptyTitleProps) {
  const Heading = `h${level}` as const;
  return <Heading data-slot="empty-title" {...props} />;
}

export function EmptyDescription(props: ComponentProps<'p'>) {
  return <p data-slot="empty-description" {...props} />;
}

export function EmptyActions(props: ComponentProps<'div'>) {
  return <div data-slot="empty-actions" {...props} />;
}
