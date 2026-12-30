'use client';

import type { ComponentProps } from 'react';

import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '#/components/scroll-area/scroll-area.js';
import type { Tone } from '#/styles/tone.js';

import type { CodeBlockMaxHeight } from './code-block-variants.js';

export type CodeBlockProps = ComponentProps<'div'> & {
  /** `danger` for an error's text (a failed request's response); neutral by default. */
  tone?: Tone | undefined;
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
 * is CSS (code-block.css), by `data-tone` and the content's `data-max-height` and `data-wrap`.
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
  /** Where the text stops and scrolls: none (all of it, the default), 9, 16 or 24 rem. */
  maxHeight?: CodeBlockMaxHeight | undefined;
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
  return (
    <ScrollArea data-max-height={maxHeight}>
      <ScrollAreaViewport aria-label={label} data-max-height={maxHeight}>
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
