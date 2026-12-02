'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import { TriangleAlertIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Alert, AlertBody } from '@jobber-space/components/alert';
import { useFieldControl } from '@jobber-space/components/field';
import { createPopoverController } from '@jobber-space/components/popover';
import { toast } from '@jobber-space/components/toast';

import { FilesBridge, mediaExtensions, TextEditorMediaProvider } from '../media/index.js';
import type { TextEditorMedia } from '../media/index.js';
import { openableRichText, richTextExtensions, richTextFeatures } from '../schema/index.js';
import type { JSONContent, RichTextFeatures } from '../schema/index.js';
import { editingExtensions } from './editing-extensions.js';
import { EditorSettingsContext } from './editor-context.js';
import { defaultEditorTexts } from './editor-texts.js';
import type { EditorTexts } from './editor-texts.js';
import { LinkBubble, LinkForm, selectionAnchor } from './link-popover.js';
import type { PasteLoss } from './pasted-content.js';
import { textEditorContentClass, textEditorRootClass } from './text-editor.styles.js';
import type { TextEditorSize } from './text-editor.styles.js';
import { Toolbar } from './toolbar.js';

/** Sets an attribute ProseMirror doesn't manage on its editing area, or takes it off. */
function setAttribute(element: HTMLElement, name: string, value: string | undefined): void {
  if (value === undefined) {
    element.removeAttribute(name);
  } else {
    element.setAttribute(name, value);
  }
}

export interface TextEditorProps {
  /** Tiptap JSON (`{ type: 'doc', … }`); read once, then the editor owns it. */
  defaultValue: JSONContent | null;
  onChange: (doc: JSONContent) => void;
  placeholder?: string;
  /** The label element's id: the editable area is named by it. */
  labelledBy?: string;
  invalid?: boolean;
  /**
   * What the text may hold beyond paragraphs, lists, emphasis and links: every feature on
   * by default. The features are its schema: check what is stored against the same ones
   * (`checkStoredText` from `/schema`).
   */
  features?: Partial<RichTextFeatures>;
  /**
   * Images and video, when `features.media` is on: where uploads go, which files are taken
   * and how stored files are shown. Without it there are no tools to add them.
   */
  media?: TextEditorMedia;
  /** The longest caption of an image or video. */
  captionMaxLength?: number;
  /** The longest alternative text of an image. */
  altMaxLength?: number;
  /** How tall the text is while it's short: a few lines (`sm`) or a page (`md`). */
  size?: TextEditorSize;
  /** What the editor says, over its English defaults (`defaultEditorTexts`). */
  texts?: Partial<EditorTexts>;
  /** The `Intl` locale of the numbers it shows (a size, a percentage); the page's `lang` without one. */
  locale?: string;
}

/**
 * A rich text: headings, emphasis, lists, quotes, links, tables and media, kept as Tiptap
 * JSON. Uncontrolled after the first render: typing goes to `onChange`, a new `defaultValue`
 * doesn't reset it (remount with a `key`). Tiptap starts in the browser, after mounting:
 * load this without a server render (`next/dynamic` with `ssr: false`), since Tiptap's React
 * binding reads `Math.random()` while rendering.
 */
export function TextEditor({
  defaultValue,
  onChange,
  placeholder,
  labelledBy,
  invalid,
  features: featuresProp,
  media: mediaProp,
  captionMaxLength = 500,
  altMaxLength = 300,
  size,
  texts: textsProp,
  locale,
}: TextEditorProps) {
  const features = richTextFeatures(featuresProp);
  const media = features.media ? mediaProp : undefined;
  const texts = useMemo(() => ({ ...defaultEditorTexts, ...textsProp }), [textsProp]);
  const settings = useMemo(() => ({ texts, locale }), [texts, locale]);

  // Paste and drop reach the uploads through this; TextEditorMediaProvider fills it.
  const [onFiles] = useState(() => new FilesBridge());
  const [content] = useState(() => openableRichText(defaultValue));
  const [unreadable, setUnreadable] = useState(false);
  // The link's form: the toolbar's button and Mod+K open it.
  const [linkForm] = useState(() => createPopoverController());

  const onLoss = ({ images, word }: PasteLoss) => {
    // An app with its own way to bring a Word document in says so after a paste from Word.
    if (word && texts.pasteFromWord) {
      toast.warning(images > 0 ? texts.pasteImagesLost(images) : texts.pasteWordLists, {
        description: texts.pasteFromWord,
      });
    } else if (images > 0) {
      toast.warning(texts.pasteImagesLost(images), {
        description: media?.accept.image ? texts.pasteImagesLostUpload : texts.pasteImagesLostNone,
      });
    }
  };

  const editor = useEditor({
    extensions: [
      ...editingExtensions({
        placeholder: placeholder ?? '',
        onLoss,
        onLinkShortcut: (current) => void linkForm.open({ anchor: selectionAnchor(current) }),
      }),
      ...richTextExtensions({
        features,
        media: media ? mediaExtensions(onFiles) : undefined,
      }),
    ],
    ...(content ? { content } : {}),
    // The editor is made in an effect after mounting, not during the first render (which
    // gets `editor` null). It keeps `onContentError`'s state change out of a render, keeps
    // the component safe where a server renders it (no hydration mismatch), and under
    // Next.js Tiptap would choose it anyway, warning in development that it isn't set.
    immediatelyRender: false,
    // Without the check a document it can't read opens empty, and what the author
    // types then replaces the saved text. A later insert that fails only does nothing.
    enableContentCheck: true,
    onContentError: ({ editor: current }) => {
      if (!current.isInitialized) {
        setUnreadable(true);
      }
    },
    editorProps: {
      attributes: {
        class: textEditorContentClass(size),
        ...(labelledBy ? { 'aria-labelledby': labelledBy } : {}),
        'aria-multiline': 'true',
        role: 'textbox',
      },
    },
    // Plain objects: ProseMirror keeps attributes in null-prototype objects, which a React
    // Server Action argument silently drops (heading levels, link addresses, an image's file).
    onUpdate: ({ editor: current }) => onChange(JSON.parse(JSON.stringify(current.getJSON()))),
  });

  // In a Field the editing area is its control: described by its hint or error, invalid
  // with it. The area is ProseMirror's element, so the attributes go on it from here.
  const control = useFieldControl()?.props({}) as Record<string, unknown> | undefined;
  const describedBy = control?.['aria-describedby'];
  const describedById =
    typeof describedBy === 'string' && describedBy !== '' ? describedBy : undefined;
  const markedInvalid = invalid ?? false;

  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }

    setAttribute(editor.view.dom, 'aria-describedby', describedById);
    setAttribute(editor.view.dom, 'aria-invalid', markedInvalid ? 'true' : undefined);
  }, [editor, describedById, markedInvalid]);

  // No editing area and no toolbar: nothing here can reach `onChange`, so the form keeps the saved text.
  if (unreadable) {
    return (
      <Alert tone="danger">
        <TriangleAlertIcon aria-hidden />
        <AlertBody>{texts.unreadable}</AlertBody>
      </Alert>
    );
  }

  return (
    <EditorSettingsContext value={settings}>
      <div
        data-slot="text-editor"
        data-invalid={invalid ? '' : undefined}
        className={textEditorRootClass}
      >
        {media ? (
          <TextEditorMediaProvider
            editor={editor}
            media={media}
            onFiles={onFiles}
            captionMaxLength={captionMaxLength}
            altMaxLength={altMaxLength}
          >
            <Toolbar editor={editor} features={features} media={media} link={linkForm} />
            <EditorContent editor={editor} />
          </TextEditorMediaProvider>
        ) : (
          <>
            <Toolbar editor={editor} features={features} media={null} link={linkForm} />
            <EditorContent editor={editor} />
          </>
        )}
        {editor ? (
          <>
            <LinkForm editor={editor} controller={linkForm} />
            <LinkBubble editor={editor} controller={linkForm} />
          </>
        ) : null}
      </div>
    </EditorSettingsContext>
  );
}
