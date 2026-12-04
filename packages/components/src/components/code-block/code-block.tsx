'use client';

import type { ComponentProps } from 'react';

import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '#/components/scroll-area/scroll-area.js';
import { cn } from '#/utils/cn.js';

import { codeBlockStyles } from './code-block.styles.js';
import type { CodeBlockStyles } from './code-block.styles.js';

const styles = codeBlockStyles();

export type CodeBlockProps = ComponentProps<'div'> & Pick<CodeBlockStyles, 'tone'>;

/**
 * Text shown as it is, in a mono face: a payload, a response, a key, a command. Its parts: a
 * CodeBlockHeader (a CodeBlockTitle and CodeBlockActions), the CodeBlockContent, a
 * CodeBlockFooter; the actions may also go straight in the block, over its top end corner.
 *
 * ```tsx
 * <CodeBlock>
 *   <CodeBlockActions>
 *     <CopyButton text={payload} aria-label="Copy the payload" />
 *   </CodeBlockActions>
 *   <CodeBlockContent maxHeight="md">{payload}</CodeBlockContent>
 * </CodeBlock>
 * ```
 *
 * `tone="danger"` for an error's text. No syntax colours: the text is shown as it is.
 */
export function CodeBlock({ tone, className, ...props }: CodeBlockProps) {
  return <div data-slot="code-block" className={cn(styles.root({ tone }), className)} {...props} />;
}

/** The title and the actions, a line over the text. */
export function CodeBlockHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="code-block-header" className={cn(styles.header(), className)} {...props} />
  );
}

/** What the text is: "Payload", "response.json". */
export function CodeBlockTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="code-block-title" className={cn(styles.title(), className)} {...props} />;
}

/** Buttons for the text (a CopyButton): in the header at its end, or in the block's corner. */
export function CodeBlockActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="code-block-actions" className={cn(styles.actions(), className)} {...props} />
  );
}

export type CodeBlockContentProps = ComponentProps<'pre'> &
  Pick<CodeBlockStyles, 'maxHeight' | 'wrap'> & {
    /** The scroller's name, once it's capped and takes the focus to scroll by keyboard: "Payload". */
    'aria-label'?: string | undefined;
  };

/**
 * The text, in a `<pre>`: whole, or past `maxHeight` in a scroller that the keyboard scrolls
 * once focused. Long lines wrap (`wrap`, the default) or scroll sideways (`wrap={false}`).
 */
export function CodeBlockContent({
  maxHeight,
  wrap,
  className,
  'aria-label': label,
  ...props
}: CodeBlockContentProps) {
  return (
    <ScrollArea className={styles.scroll({ maxHeight })}>
      <ScrollAreaViewport aria-label={label} className={styles.scroll({ maxHeight })}>
        <pre
          data-slot="code-block-content"
          className={cn(styles.content({ wrap }), className)}
          {...props}
        />
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
      {wrap === false ? (
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      ) : null}
    </ScrollArea>
  );
}

/** A line under the text: its size, where it came from. */
export function CodeBlockFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="code-block-footer" className={cn(styles.footer(), className)} {...props} />
  );
}
