/** What an icon of the editor says. An app's look draws each as it likes. */
export type EditorIconName =
  | 'bold'
  | 'bulletList'
  | 'cancel'
  | 'edit'
  | 'embed'
  | 'heading2'
  | 'heading3'
  | 'highlight'
  | 'image'
  | 'italic'
  | 'link'
  | 'orderedList'
  | 'quote'
  | 'redo'
  | 'remove'
  | 'replace'
  | 'sizeFull'
  | 'sizeMedium'
  | 'sizeSmall'
  | 'table'
  | 'unavailable'
  | 'undo'
  | 'unlink'
  | 'video'
  | 'warning';

export interface EditorIconProps {
  name: EditorIconName;
  /** The slot, where the icon isn't a tool's. */
  slot?: `text-${'editor' | 'view'}-${string}icon`;
}

/** An icon the editor draws itself: an empty element, whose drawing is the app's CSS's, by `data-icon`. */
export function EditorIcon({ name, slot = 'text-editor-icon' }: EditorIconProps) {
  return <span data-slot={slot} data-icon={name} aria-hidden />;
}
