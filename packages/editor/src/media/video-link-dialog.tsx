'use client';

import { useId, useState } from 'react';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@jobber-space/components/dialog';
import { Field, FieldError, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';

import { parseVideoLink } from '../document/index.js';
import type { VideoLink } from '../document/index.js';
import { useEditorTexts } from '../editor/editor-context.js';
import type { MediaTexts } from '../editor/editor-texts.js';

export interface VideoLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (link: VideoLink) => void;
}

export function VideoLinkDialog({ open, onOpenChange, onInsert }: VideoLinkDialogProps) {
  const texts = useEditorTexts<MediaTexts>();
  const id = useId();
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  const insert = () => {
    const link = parseVideoLink(value);

    if (!link) {
      setError(true);
      return;
    }

    onInsert(link);
    onOpenChange(false);
    setValue('');
    setError(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setValue('');
          setError(false);
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{texts.embedTitle}</DialogTitle>
          <DialogDescription>{texts.embedDescription}</DialogDescription>
        </DialogHeader>
        {/* Not a <form>: the editor is inside the page's form, and Enter here mustn't send it. */}
        <div data-slot="text-editor-embed-fields">
          <Field invalid={error}>
            <FieldLabel htmlFor={id}>{texts.embedUrl}</FieldLabel>
            <Input
              id={id}
              type="url"
              inputMode="url"
              placeholder="https://www.youtube.com/watch?v=…"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setError(false);
              }}
              aria-invalid={error || undefined}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  insert();
                }
              }}
            />
            {error ? <FieldError match>{texts.embedInvalid}</FieldError> : null}
          </Field>
          <DialogFooter>
            <DialogClose
              render={
                <button type="button" data-slot="text-editor-embed-cancel">
                  {texts.cancel}
                </button>
              }
            />
            <button type="button" data-slot="text-editor-embed-insert" onClick={insert}>
              {texts.embedInsert}
            </button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
