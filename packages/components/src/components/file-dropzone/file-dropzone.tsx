'use client';

import * as Sdk from '@ui-sdk/react/file-input';
import type { FileInputChange, FileRejection } from '@ui-sdk/react/file-input';
import { useRef } from 'react';
import type { ComponentProps, ReactNode } from 'react';

import { defined } from '#/sdk/loose.js';
import { cn } from '#/utils/cn.js';

import { fileDropzoneStyles } from './file-dropzone.styles.js';

// Its controller, ui-sdk's: opens the file chooser or sets the files from outside.
export { createFileInputController } from '@ui-sdk/react/file-input';
export type {
  FileInputChange,
  FileInputController,
  FileRejection,
  FileRejectionReason,
} from '@ui-sdk/react/file-input';

const styles = fileDropzoneStyles();

/**
 * The zone keeps no files: each choice goes to `onFiles`, and the next one starts afresh. The
 * value stays empty, and each change to it is refused (`details.cancel()`), so ui-sdk knows
 * the owner didn't just forget to update it.
 */
const NO_FILES: File[] = [];

/** What came with a choice besides the files taken: the ones refused, each with why. */
export interface FileDropzoneDetails {
  /**
   * The files that failed a rule, with every reason: `file-type` (not in `accept`),
   * `file-too-large` / `file-too-small` (`maxSize`, `minSize`), `too-many-files` (`maxFiles`,
   * or more than one without `multiple`), or what `validate` returned.
   */
  rejected: FileRejection[];
}

export interface FileDropzoneProps extends Omit<ComponentProps<'div'>, 'onDrop' | 'children'> {
  /**
   * A choice, drop or paste: the files that passed the rules, and in `details.rejected` those
   * that didn't, for the caller to say why. Called once per choice, with at least one file in
   * either.
   */
  onFiles: (files: File[], details: FileDropzoneDetails) => void;
  /** The file types it takes (`image/*`, `.pdf`), which the picker offers too. */
  accept?: string | undefined;
  multiple?: boolean | undefined;
  /** The most files it takes at a time; the rest are refused (`too-many-files`). */
  maxFiles?: number | undefined;
  /** The largest file it takes, in bytes (`file-too-large`). */
  maxSize?: number | undefined;
  /** The smallest file it takes, in bytes (`file-too-small`). */
  minSize?: number | undefined;
  /**
   * A rule of one's own: return a reason (`'duplicate'`) to refuse the file, nothing to take
   * it. `batch.accepted` holds the files of the same choice taken before it.
   */
  validate?:
    | ((file: File, batch: { accepted: readonly File[] }) => string | null | undefined | void)
    | undefined;
  /**
   * What a screen reader hears after a choice; nothing by default, since the caller's list
   * or message says what was taken.
   */
  announcement?: ((change: FileInputChange) => string | null | undefined) | undefined;
  disabled?: boolean | undefined;
  /** Marks the zone as an invalid field (a red border). */
  invalid?: boolean | undefined;
  /** The label of the button, for a zone inside a labelled field. */
  'aria-labelledby'?: string | undefined;
  children: ReactNode;
}

/**
 * A zone to drop files on or click to choose them, on ui-sdk's file input. No upload: it
 * hands the files to `onFiles`, those that passed its rules (`accept`, `maxSize`,
 * `maxFiles`, `validate`) and those refused, each with why; the caller sends them. The whole zone is
 * the button that opens the picker, so a click anywhere opens it and keyboard focus shows
 * on the zone; files dropped on it, or pasted while it has focus, arrive the same way, and
 * a file dropped beside it doesn't open in the browser.
 *
 * ```tsx
 * <FileDropzone
 *   accept="application/pdf"
 *   multiple
 *   maxSize={10 * 1024 * 1024}
 *   onFiles={(files, { rejected }) => {
 *     add(files);
 *     if (rejected.length > 0) toast({ type: 'error', title: `${rejected.length} not taken` });
 *   }}
 * >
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
  maxFiles,
  maxSize,
  minSize,
  validate,
  announcement = () => null,
  disabled,
  invalid,
  'aria-labelledby': labelledBy,
  className,
  children,
  ...props
}: FileDropzoneProps) {
  const pending = useRef<{ files: File[]; rejected: FileRejection[] } | null>(null);

  // ui-sdk reports a drop's accepted files and its rejected ones in two calls, one
  // after the other: they go to the caller together.
  const take = (files: readonly File[], rejected: readonly FileRejection[]) => {
    if (!pending.current) {
      pending.current = { files: [], rejected: [] };

      queueMicrotask(() => {
        const batch = pending.current;
        pending.current = null;

        if (batch) {
          onFiles(batch.files, { rejected: batch.rejected });
        }
      });
    }

    pending.current.files.push(...files);
    pending.current.rejected.push(...rejected);
  };

  return (
    <Sdk.FileInput
      {...defined({ accept, multiple, maxFiles, maxSize, minSize, validate, disabled })}
      value={NO_FILES}
      onValueChange={(_, details) => {
        details.cancel();

        if (details.added.length > 0) {
          take(details.added, []);
        }
      }}
      onReject={(rejected) => {
        if (rejected.length > 0) {
          take([], rejected);
        }
      }}
      announcement={announcement}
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
