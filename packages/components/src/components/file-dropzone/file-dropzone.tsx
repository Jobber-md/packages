'use client';

import * as Sdk from '@ui-sdk/react/file-input';
import { useRef } from 'react';
import type { ComponentProps, ReactNode } from 'react';

import { defined } from '#/sdk/loose.js';
import { cn } from '#/utils/cn.js';

import { fileDropzoneStyles } from './file-dropzone.styles.js';

// Its controller, ui-sdk's: opens the file chooser or sets the files from outside.
export { createFileInputController } from '@ui-sdk/react/file-input';
export type { FileInputController } from '@ui-sdk/react/file-input';

const styles = fileDropzoneStyles();

/**
 * The zone keeps no files: each choice goes to `onFiles`, and the next one starts afresh. The
 * value stays empty, and each change to it is refused (`details.cancel()`), so ui-sdk knows
 * the owner didn't just forget to update it.
 */
const NO_FILES: File[] = [];

export interface FileDropzoneProps extends Omit<ComponentProps<'div'>, 'onDrop' | 'children'> {
  /** The chosen, dropped or pasted files; called with at least one. */
  onFiles: (files: File[]) => void;
  /**
   * File types the picker offers (`input.accept`). A dropped file of another type still
   * reaches `onFiles`, for the caller to say why it doesn't take it.
   */
  accept?: string | undefined;
  multiple?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Marks the zone as an invalid field (a red border). */
  invalid?: boolean | undefined;
  /** The label of the button, for a zone inside a labelled field. */
  'aria-labelledby'?: string | undefined;
  children: ReactNode;
}

/**
 * A zone to drop files on or click to choose them, on ui-sdk's file input. No upload: it
 * hands the chosen files to `onFiles`, the caller checks and sends them. The whole zone is
 * the button that opens the picker, so a click anywhere opens it and keyboard focus shows
 * on the zone; files dropped on it, or pasted while it has focus, arrive the same way, and
 * a file dropped beside it doesn't open in the browser.
 *
 * ```tsx
 * <FileDropzone accept="application/pdf" multiple onFiles={add}>
 *   <FileDropzoneIcon><UploadIcon /></FileDropzoneIcon>
 *   <FileDropzoneTitle>
 *     Drop files here or <FileDropzoneAction>choose</FileDropzoneAction>
 *   </FileDropzoneTitle>
 *   <FileDropzoneHint>PDF · up to 10 MB</FileDropzoneHint>
 * </FileDropzone>
 * ```
 *
 * The parts inside are spans: they are the button's text, and its name unless
 * `aria-labelledby` names it.
 */
export function FileDropzone({
  onFiles,
  accept,
  multiple,
  disabled,
  invalid,
  'aria-labelledby': labelledBy,
  className,
  children,
  ...props
}: FileDropzoneProps) {
  const pending = useRef<File[]>([]);

  // ui-sdk reports a drop's accepted files and its rejected ones in two calls, one
  // after the other: they go to the caller together.
  const take = (files: readonly File[]) => {
    if (pending.current.length === 0) {
      queueMicrotask(() => {
        const taken = pending.current;
        pending.current = [];
        onFiles(taken);
      });
    }

    pending.current.push(...files);
  };

  return (
    <Sdk.FileInput
      {...defined({ accept, multiple, disabled })}
      value={NO_FILES}
      onValueChange={(_, details) => {
        details.cancel();

        if (details.added.length > 0) {
          take(details.added);
        }
      }}
      onReject={(rejected) => {
        // Of another type: the caller explains. More than a single zone takes are dropped.
        const typed = rejected.filter((entry) => entry.reasons.includes('file-type'));

        if (typed.length > 0) {
          take(typed.map((entry) => entry.file));
        }
      }}
      // ui-sdk's own announcement is English ("1 file accepted."); the caller's list of
      // files says what was taken.
      announcement={() => null}
    >
      <Sdk.FileInputDropzone
        data-invalid={invalid || undefined}
        className={cn(styles.root(), className)}
        {...defined(props)}
      >
        <Sdk.FileInputTrigger
          {...defined({ 'aria-labelledby': labelledBy })}
          aria-invalid={invalid || undefined}
          className={styles.trigger()}
        >
          {children}
        </Sdk.FileInputTrigger>
      </Sdk.FileInputDropzone>
    </Sdk.FileInput>
  );
}

/** The icon, decorative. */
export function FileDropzoneIcon({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="file-dropzone-icon"
      aria-hidden
      className={cn(styles.icon(), className)}
      {...props}
    />
  );
}

/** "Drop files here or choose": the zone's line of text. */
export function FileDropzoneTitle({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span data-slot="file-dropzone-title" className={cn(styles.title(), className)} {...props} />
  );
}

/** The "choose" word in the title, coloured like a link (the whole zone is the button). */
export function FileDropzoneAction({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span data-slot="file-dropzone-action" className={cn(styles.action(), className)} {...props} />
  );
}

/** What it takes: types and the size limit. */
export function FileDropzoneHint({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span data-slot="file-dropzone-hint" className={cn(styles.hint(), className)} {...props} />
  );
}
