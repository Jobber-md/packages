'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { RefCallback } from 'react';

import { Alert, AlertBody } from '@jobber-space/components/alert';
import { useFieldControl } from '@jobber-space/components/field';
import { createPopoverController } from '@jobber-space/components/popover';
import { toast } from '@jobber-space/components/toast';

import { EditorIcon } from '../editor-icon.js';
import { featureExtensions } from '../schema/extensions.js';
import { openableRichText } from '../schema/index.js';
import type { JSONContent, TextFeature } from '../schema/index.js';
import { editingExtensions } from './editing-extensions.js';
import { EditorSettingsContext } from './editor-context.js';
import { editorExtensions, editorPart } from './editor-feature.js';
import type { BaseEditorTexts } from './editor-texts.js';
import { LinkBubble, LinkForm, selectionAnchor } from './link-popover.js';
import { OwnField } from './own-field.js';
import type { PasteLoss } from './pasted-content.js';
import { Toolbar } from './toolbar.js';

/** How tall the text is while it's short: a few lines, or a page. */
type TextEditorSize = 'sm' | 'md';

/** Sets an attribute ProseMirror doesn't manage on its editing area, or takes it off. */
function setAttribute(element: HTMLElement, name: string, value: string | undefined): void {
  if (value === undefined) {
    element.removeAttribute(name);
  } else {
    element.setAttribute(name, value);
  }
}

/** What a Field gives its control, as far as the editing area takes it. */
interface FieldControlAttributes {
  id?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: string;
  ref?: RefCallback<HTMLElement>;
}

/** What an editor is made of, ready: its features in one order, its tools, what it says. */
export interface EditorSetup {
  features: readonly TextFeature[];
  toolbar: readonly string[];
  texts: BaseEditorTexts;
}

/** What every editor takes, whatever its features. */
export interface BaseEditorProps {
  /** Tiptap JSON (`{ type: 'doc', … }`); read once, then the editor owns it. */
  defaultValue: JSONContent | null;
  onChange: (doc: JSONContent) => void;
  placeholder?: string;
  /** The label element's id: the editable area is named by it. In a Field its FieldLabel names it. */
  labelledBy?: string;
  /** Draws it as invalid; left out, it is as the Field around it. */
  invalid?: boolean;
  /** How tall the text is while it's short: a few lines (`sm`) or a page (`md`, as without it). */
  size?: TextEditorSize;
  /** The `Intl` locale of the numbers it shows (a size, a percentage); the page's `lang` without one. */
  locale?: string;
}

export interface BaseEditorOptions {
  setup: EditorSetup;
  props: BaseEditorProps & { texts?: object };
}

/** The editor of `createTextEditor` and `TextEditor`: every editor is this one, with its features. */
export function BaseEditor({ setup, props }: BaseEditorOptions) {
  const { features } = setup;
  const { defaultValue, onChange, placeholder, labelledBy, invalid, size, locale } = props;

  const texts = useMemo<BaseEditorTexts>(
    () => ({ ...setup.texts, ...props.texts }),
    [setup, props.texts],
  );

  const settings = useMemo(() => ({ texts, locale }), [texts, locale]);

  // What each feature keeps for this editor, made once.
  const [instances] = useState(
    () => new Map(features.map((feature) => [feature.name, editorPart(feature)?.setup?.()])),
  );

  const [content] = useState(() => openableRichText(defaultValue));
  // The text as last typed. An editor kept under React's `<Activity>` is destroyed as it is
  // hidden and made anew as it is shown: from this, not from the text it once started with.
  const typed = useRef<JSONContent | null>(null);
  const [unreadable, setUnreadable] = useState(false);
  // The link's form: the toolbar's button and Mod+K open it.
  const [linkForm] = useState(() => createPopoverController());

  const contextOf = (feature: TextFeature) => ({
    props,
    instance: instances.get(feature.name) as unknown,
  });

  const onLoss = ({ images, word }: PasteLoss) => {
    const takesImages = features.some((feature) => editorPart(feature)?.takesImages?.(props));

    // An app with its own way to bring a Word document in says so after a paste from Word.
    if (word && texts.pasteFromWord) {
      toast.warning(images > 0 ? texts.pasteImagesLost(images) : texts.pasteWordLists, {
        description: texts.pasteFromWord,
      });
    } else if (images > 0) {
      toast.warning(texts.pasteImagesLost(images), {
        description: takesImages ? texts.pasteImagesLostUpload : texts.pasteImagesLostNone,
      });
    }
  };

  const editor = useEditor({
    extensions: [
      ...editingExtensions({
        placeholder: placeholder ?? '',
        onLoss,
        rules: features.flatMap((feature) => editorPart(feature)?.paste ?? []),
        onLinkShortcut: (current) => void linkForm.open({ anchor: selectionAnchor(current) }),
      }),
      ...features.flatMap((feature) => editorPart(feature)?.editing?.(contextOf(feature)) ?? []),
      ...featureExtensions(features, (feature) => editorExtensions(feature, contextOf(feature))),
    ],
    ...(content ? { content } : {}),
    onBeforeCreate: ({ editor: current }) => {
      if (typed.current) {
        current.options.content = typed.current;
      }
    },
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
        // editor.css draws it by its slot, a page tall, or as its size says.
        'data-slot': 'text-editor-content',
        ...(size && { 'data-size': size }),
        'aria-multiline': 'true',
        role: 'textbox',
      },
    },
    // Plain objects: ProseMirror keeps attributes in null-prototype objects, which a React
    // Server Action argument silently drops (heading levels, link addresses, an image's file).
    onUpdate: ({ editor: current }) => {
      const doc = JSON.parse(JSON.stringify(current.getJSON())) as JSONContent;

      typed.current = doc;
      onChange(doc);
    },
  });

  // In a Field the editing area is its control: named by its label, which focuses it when
  // pressed, described by its hint or error, invalid with it. The area is ProseMirror's element,
  // so the attributes go on it from here.
  const control = useFieldControl()?.props({}) as FieldControlAttributes | undefined;
  const id = control?.id;
  const labelId = labelledBy ?? control?.['aria-labelledby'];
  const describedById = control?.['aria-describedby'] || undefined;
  const markedInvalid = invalid ?? control?.['aria-invalid'] === 'true';

  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }

    setAttribute(editor.view.dom, 'id', id);
    setAttribute(editor.view.dom, 'aria-labelledby', labelId);
    setAttribute(editor.view.dom, 'aria-describedby', describedById);
    setAttribute(editor.view.dom, 'aria-invalid', markedInvalid ? 'true' : undefined);
  }, [editor, id, labelId, describedById, markedInvalid]);

  // After the attributes: the field reads the area's id as it joins.
  const joinField = control?.ref;

  useEffect(() => {
    if (!editor || editor.isDestroyed || !joinField) {
      return;
    }

    const leave = joinField(editor.view.dom);

    return () => {
      if (typeof leave === 'function') {
        leave();
      } else {
        joinField(null);
      }
    };
  }, [editor, joinField]);

  // No editing area and no toolbar: nothing here can reach `onChange`, so the form keeps the saved text.
  if (unreadable) {
    return (
      <Alert data-editor-part="unreadable">
        <EditorIcon name="warning" slot="text-editor-unreadable-icon" />
        <AlertBody>{texts.unreadable}</AlertBody>
      </Alert>
    );
  }

  const inside = features.reduceRight(
    (children, feature) => {
      const Provider = editorPart(feature)?.Provider;

      return Provider ? (
        <Provider editor={editor} {...contextOf(feature)}>
          {children}
        </Provider>
      ) : (
        children
      );
    },
    <>
      <OwnField>
        <Toolbar
          editor={editor}
          props={props}
          features={features}
          items={setup.toolbar}
          link={linkForm}
        />
      </OwnField>
      <EditorContent editor={editor} />
    </>,
  );

  return (
    <EditorSettingsContext value={settings}>
      <div data-slot="text-editor" data-invalid={markedInvalid ? '' : undefined}>
        {inside}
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
