import type { ComponentProps, CSSProperties } from 'react';

import { withLook } from '#/sdk/look.js';
import { ScrollBox } from '#/utils/scroll-box.js';
import type { Look } from '#/variants/variant-of.js';

export type CodeBlockProps = ComponentProps<'div'> & Look<'code-block'>;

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
export function CodeBlock(props: CodeBlockProps) {
  return <div data-slot="code-block" {...withLook('code-block', props)} />;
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
  /** The scroller's name, for one that takes the focus to scroll by keyboard: "Payload". */
  'aria-label'?: string | undefined;
};

/**
 * The text, in a `<pre>`: whole, or past `maxHeight` in a scroller that the keyboard scrolls
 * once focused. Long lines wrap (`wrap`, the default) or scroll sideways (`wrap={false}`). The
 * scroller (`code-block-scroller`) is the browser's own, and so is its scrollbar: the app's CSS
 * sets `scrollbar-width` and `scrollbar-color`. The other props go to the `<pre>`.
 */
export function CodeBlockContent({
  maxHeight,
  wrap = true,
  'aria-label': label,
  ...props
}: CodeBlockContentProps) {
  return (
    <ScrollBox
      data-slot="code-block-scroller"
      {...(label ? { role: 'region', 'aria-label': label } : {})}
      {...(maxHeight === undefined ? {} : { style: { maxHeight } })}
    >
      <pre data-slot="code-block-content" data-wrap={wrap} {...props} />
    </ScrollBox>
  );
}

/** A line under the text: its size, where it came from. */
export function CodeBlockFooter(props: ComponentProps<'div'>) {
  return <div data-slot="code-block-footer" {...props} />;
}
