'use client';

import { getMarkRange } from '@tiptap/core';
import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';
import { useEffect, useId, useState } from 'react';
import type { MouseEvent } from 'react';

import { Field, FieldError, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
} from '@jobber-space/components/popover';
import type { PopoverController } from '@jobber-space/components/popover';
import { TextLink } from '@jobber-space/components/text-link';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';

import { linkHref, MarkName } from '../document/index.js';
import { EditorIcon } from '../editor-icon.js';
import { useEditorTexts } from './editor-context.js';

/*
 * Links without `window.prompt`: a form for the address (from the toolbar's
 * button or Mod+K in the text), and over a link the cursor is in, where it goes
 * with buttons to change or remove it. Both on the kit's Popover, which places
 * itself: no second positioning library.
 */

/** Where the selection is on the screen: the form opens there from Mod+K. */
export function selectionAnchor(editor: Editor) {
  return {
    getBoundingClientRect: () => {
      const { from, to } = editor.state.selection;
      const start = editor.view.coordsAtPos(from);
      const end = editor.view.coordsAtPos(to);
      const left = Math.min(start.left, end.left);

      return new DOMRect(
        left,
        start.top,
        Math.max(1, Math.max(start.right, end.right) - left),
        end.bottom - start.top,
      );
    },
  };
}

/** The link the cursor is in, as an element: the bubble stands on it. */
function linkElement(editor: Editor): HTMLAnchorElement | null {
  const { node } = editor.view.domAtPos(editor.state.selection.from);
  const element = node.nodeType === Node.TEXT_NODE ? node.parentElement : (node as Element);

  return element?.closest('a') ?? null;
}

/** Pressing the bubble mustn't take the focus from the text, or it would close first. */
const keepFocus = (event: MouseEvent) => event.preventDefault();

/** The link's range around the cursor, or null outside one. */
function linkRange(editor: Editor) {
  const { $from } = editor.state.selection;

  return getMarkRange($from, editor.schema.marks[MarkName.Link]!) ?? null;
}

export interface LinkPopoverProps {
  editor: Editor;
  /** Opens the form: the toolbar's button and Mod+K share it. */
  controller: PopoverController;
}

/** The form: the address, and its text when nothing is selected; apply, remove or cancel. */
export function LinkForm({ editor, controller }: LinkPopoverProps) {
  const title = useId();

  return (
    <Popover controller={controller}>
      <PopoverContent
        aria-labelledby={title}
        data-editor-part="link-form"
        // Back to the text, where the link is: from the toolbar's button too.
        // None while it has no view: shown again under `<Activity>`, before it is made anew.
        finalFocus={editor.isDestroyed ? null : editor.view.dom}
      >
        <LinkFormFields editor={editor} controller={controller} titleId={title} />
      </PopoverContent>
    </Popover>
  );
}

interface LinkFormFieldsProps extends LinkPopoverProps {
  titleId: string;
}

/** Mounted with each opening (the content unmounts when closed): it starts from the link the cursor is in. */
function LinkFormFields({ editor, controller, titleId }: LinkFormFieldsProps) {
  const texts = useEditorTexts();
  const id = useId();
  const [existing] = useState(
    () => editor.getAttributes(MarkName.Link)['href'] as string | undefined,
  );
  const [needsText] = useState(() => !existing && editor.state.selection.empty);
  const [address, setAddress] = useState(existing ?? '');
  const [text, setText] = useState('');
  const [invalid, setInvalid] = useState(false);

  const apply = () => {
    const href = linkHref(address);

    if (!href) {
      setInvalid(true);
      return;
    }

    // Closed first: it gives the focus back to the text, where the browser puts the caret
    // where it last was. The change after it leaves the caret after the link.
    controller.close();

    const chain = editor.chain().focus();

    if (existing) {
      chain.extendMarkRange(MarkName.Link).setLink({ href }).run();
    } else if (needsText) {
      chain
        .insertContent({
          type: 'text',
          text: text.trim() || address.trim(),
          marks: [{ type: MarkName.Link, attrs: { href } }],
        })
        // What is typed next isn't part of the link.
        .unsetMark(MarkName.Link)
        .run();
    } else {
      chain.setLink({ href }).run();
    }
  };

  return (
    // Not a <form>: the editor is inside the page's form, and Enter here mustn't send it.
    <div data-slot="text-editor-link-fields">
      <PopoverTitle id={titleId}>{existing ? texts.linkEdit : texts.linkAdd}</PopoverTitle>
      <Field invalid={invalid}>
        <FieldLabel htmlFor={`${id}-address`}>{texts.linkAddress}</FieldLabel>
        <Input
          id={`${id}-address`}
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="https://"
          value={address}
          aria-invalid={invalid || undefined}
          onChange={(event) => {
            setAddress(event.target.value);
            setInvalid(false);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              apply();
            }
          }}
        />
        {invalid ? <FieldError match>{texts.linkInvalid}</FieldError> : null}
      </Field>
      {needsText ? (
        <Field>
          <FieldLabel htmlFor={`${id}-text`}>{texts.linkText}</FieldLabel>
          <Input
            id={`${id}-text`}
            autoComplete="off"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                apply();
              }
            }}
          />
        </Field>
      ) : null}
      <div data-slot="text-editor-link-actions">
        {existing ? (
          <button
            type="button"
            data-slot="text-editor-link-remove"
            onClick={() => {
              controller.close();
              editor.chain().focus().extendMarkRange(MarkName.Link).unsetLink().run();
            }}
          >
            {texts.linkRemove}
          </button>
        ) : null}
        <span data-slot="text-editor-link-buttons">
          <PopoverClose data-slot="text-editor-link-cancel">{texts.cancel}</PopoverClose>
          <button type="button" data-slot="text-editor-link-apply" onClick={apply}>
            {texts.linkApply}
          </button>
        </span>
      </div>
    </div>
  );
}

/**
 * Over the link the cursor is in, while the text has the focus: where it goes
 * (opens in a new tab), change, remove. The focus stays in the text; Mod+K and
 * the toolbar's button reach the same from the keyboard. Escape hides it until
 * the cursor leaves the link.
 */
export function LinkBubble({ editor, controller }: LinkPopoverProps) {
  const texts = useEditorTexts();
  const link = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      // `view.hasFocus()` reads the focused element, `isFocused` waits for a focus event.
      // A destroyed editor has no view to ask: shown again under `<Activity>`, this runs before
      // the new one is made.
      const range =
        !current.isDestroyed && current.view.hasFocus() && current.isActive(MarkName.Link)
          ? linkRange(current)
          : null;

      return range
        ? { from: range.from, href: current.getAttributes(MarkName.Link)['href'] as string }
        : null;
    },
    equalityFn: (a, b) => a?.from === b?.from && a?.href === b?.href,
  });
  // The link Escape hid, by where it starts.
  const [hidden, setHidden] = useState<number | null>(null);

  // Out of the link, Escape is forgotten: coming back shows it again.
  if (link === null && hidden !== null) {
    setHidden(null);
  }

  const from = link && hidden !== link.from ? link.from : null;

  // The focus is the text's, so the popover doesn't hear Escape: the text does.
  useEffect(() => {
    if (from === null) {
      return;
    }

    const text = editor.view.dom;
    // Escape closes the innermost thing first: this, not the table the link is in
    // (`leaveTable`) or a dialog around the editor. Capturing runs it before
    // ProseMirror's own listener on the same element, which it then skips.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopImmediatePropagation();
        setHidden(from);
      }
    };

    text.addEventListener('keydown', onKeyDown, { capture: true });

    return () => text.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [editor, from]);

  return (
    <Popover open={from !== null}>
      <PopoverContent
        aria-label={texts.link}
        anchor={{
          getBoundingClientRect: () =>
            linkElement(editor)?.getBoundingClientRect() ??
            selectionAnchor(editor).getBoundingClientRect(),
        }}
        side="bottom"
        align="start"
        sideOffset={4}
        initialFocus="none"
        finalFocus="none"
        data-editor-part="link-bubble"
      >
        {link ? (
          <>
            <TextLink
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              data-editor-part="link-address"
              onMouseDown={keepFocus}
            >
              {link.href.replace(/^mailto:/, '')}
            </TextLink>
            <Tooltip type="label">
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    data-slot="text-editor-link-edit"
                    aria-label={texts.linkEdit}
                  />
                }
                onMouseDown={keepFocus}
                onClick={() => {
                  const anchor = linkElement(editor);
                  void controller.open(anchor ? { anchor } : {});
                }}
              >
                <EditorIcon name="edit" />
              </TooltipTrigger>
              <TooltipContent>{texts.linkEdit}</TooltipContent>
            </Tooltip>
            <Tooltip type="label">
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    data-slot="text-editor-link-unlink"
                    aria-label={texts.linkRemove}
                  />
                }
                onMouseDown={keepFocus}
                onClick={() =>
                  editor.chain().focus().extendMarkRange(MarkName.Link).unsetLink().run()
                }
              >
                <EditorIcon name="unlink" />
              </TooltipTrigger>
              <TooltipContent>{texts.linkRemove}</TooltipContent>
            </Tooltip>
          </>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
