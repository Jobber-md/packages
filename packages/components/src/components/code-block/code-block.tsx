'use client';

import type { ComponentProps, CSSProperties } from 'react';

import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '#/components/scroll-area/scroll-area.js';
import type { Given } from '#/sdk/loose.js';
import type { SlotVariant } from '#/variants/variant-of.js';

export type CodeBlockProps = ComponentProps<'div'> & {
  /** `danger` for an error's text (a failed request's response); neutral by default. */
  tone?: Given<SlotVariant<'code-block', 'tone'>>;
};

/**
 * Text shown as it is, in a mono face: a payload, a response, a key, a command. Its parts: a
 * CodeBlockHeader (a CodeBlockTitle and CodeBlockActions), the CodeBlockContent, a
 * CodeBlockFooter; the actions may also go straight in the block, over its top end corner.
 *
 * ```tsx
 * <CodeBlock>
 *   <CodeBlockActions>
 *     <Button variant="ghost" tone="neutral" size="sm" aria-label="Copy the payload" onClick={() => copy(payload)}>
 *       {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
 *     </Button>
 *   </CodeBlockActions>
 *   <CodeBlockContent maxHeight="md">{payload}</CodeBlockContent>
 * </CodeBlock>
 * ```
 *
 * `tone="danger"` for an error's text. No syntax colours: the text is shown as it is. Its look
 * is the app's CSS, by `data-tone` and the content's `data-wrap`.
 */
export function CodeBlock({ tone, ...props }: CodeBlockProps) {
  return <div data-slot="code-block" data-tone={tone} {...props} />;
}

/** The title and the actions, a line over the text. */
export function CodeBlockHeader(props: ComponentProps<'div'>) {
  return <div data-slot="code-block-header" {...props} />;
}

/** What the text is: "Payload", "response.json". */
export function CodeBlockTitle(props: ComponentProps<'div'>) {
  return <div data-slot="code-block-title" {...props} />;
}

/** Buttons for the text (one that copies it, with `useCopy`): in the header at its end, or in the block's corner. */
export function CodeBlockActions(props: ComponentProps<'div'>) {
  return <div data-slot="code-block-actions" {...props} />;
}

export type CodeBlockContentProps = ComponentProps<'pre'> & {
  /** How tall the text may grow (`16rem`, `50vh`): past it, it scrolls. All of it without one. */
  maxHeight?: CSSProperties['maxHeight'] | undefined;
  /** Long lines wrap (the default), or keep their shape and scroll sideways (`false`). */
  wrap?: boolean | undefined;
  /** The scroller's name, once it's capped and takes the focus to scroll by keyboard: "Payload". */
  'aria-label'?: string | undefined;
};

/**
 * The text, in a `<pre>`: whole, or past `maxHeight` in a scroller that the keyboard scrolls
 * once focused. Long lines wrap (`wrap`, the default) or scroll sideways (`wrap={false}`).
 */
export function CodeBlockContent({
  maxHeight,
  wrap = true,
  'aria-label': label,
  ...props
}: CodeBlockContentProps) {
  const height = maxHeight === undefined ? undefined : { style: { maxHeight } };

  return (
    <ScrollArea {...height}>
      <ScrollAreaViewport aria-label={label} {...height}>
        <pre data-slot="code-block-content" data-wrap={wrap} {...props} />
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
      {wrap ? null : (
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      )}
    </ScrollArea>
  );
}

/** A line under the text: its size, where it came from. */
export function CodeBlockFooter(props: ComponentProps<'div'>) {
  return <div data-slot="code-block-footer" {...props} />;
}
