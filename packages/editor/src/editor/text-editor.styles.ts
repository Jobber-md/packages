import { tv } from '@jobber-space/components/utils';

const textEditorStyles = tv({
  slots: {
    // `overflow-clip`, not `-hidden`, keeps the rounded corners without making this a scroll
    // container: the toolbar stays sticky to the page's.
    root: 'overflow-clip rounded-lg border border-neutral bg-surface transition-[border-color,box-shadow] duration-150 ease-out focus-within:border-primary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus focus-within:outline-solid data-invalid:border-danger',
    // ProseMirror's editing area. The placeholder is Tiptap's `is-editor-empty` class with
    // the text in `data-placeholder`, shown by its first block.
    content:
      'prose-article px-4 py-3 text-neutral outline-none [&_.is-editor-empty:first-child::before]:pointer-events-none [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:text-neutral-subtle [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]',
  },
  variants: {
    /** How tall the text is while it's short: a few lines, or a page. */
    size: {
      sm: { content: 'min-h-24' },
      md: { content: 'min-h-64' },
    },
  },
  defaultVariants: { size: 'md' },
});

/*
 * Called here, not where they are used: tailwind-variants' types live in the components'
 * dependencies, and the declaration of an exported recipe would name them.
 */
const styles = textEditorStyles();

export type TextEditorSize = 'sm' | 'md';

export const textEditorRootClass: string = styles.root();

export function textEditorContentClass(size: TextEditorSize | undefined): string {
  return styles.content({ size });
}
