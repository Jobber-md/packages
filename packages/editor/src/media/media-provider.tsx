'use client';

import type { Editor } from '@tiptap/core';
import { NodeSelection } from '@tiptap/pm/state';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { toast } from '@jobber-space/components/toast';

import { formatNumber, useEditorLocale, useEditorTexts } from '../editor/editor-context.js';
import type { MediaTexts } from '../editor/editor-texts.js';
import { kindOf, Uploads } from './uploads.js';
import type { FilesBridge, MediaController, MediaKind, TextEditorMedia } from './uploads.js';

const MediaContext = createContext<MediaController | null>(null);

export function useMediaController(): MediaController {
  const controller = useContext(MediaContext);
  if (!controller) {
    throw new Error('Media nodes need <TextEditorMediaProvider>');
  }
  return controller;
}

/**
 * Where a new image or video goes: at `pos` (a drop), after a selected image
 * or video (rather than in its place), else at the selection.
 */
export function insertMedia(editor: Editor, node: object, pos?: number): void {
  const { selection } = editor.state;
  const at = pos ?? (selection instanceof NodeSelection ? selection.to : undefined);
  const chain = editor.chain().focus();
  (at === undefined ? chain.insertContent(node) : chain.insertContentAt(at, node)).run();
}

/** The node's position by its upload, or `null` once it is gone (deleted, undone). */
function findUpload(editor: Editor, uploadId: string): number | null {
  let found: number | null = null;
  editor.state.doc.descendants((node, pos) => {
    if (found !== null) {
      return false;
    }
    if (node.attrs['uploadId'] === uploadId) {
      found = pos;
      return false;
    }
    return undefined;
  });
  return found;
}

export interface TextEditorMediaProviderProps {
  editor: Editor | null;
  media: TextEditorMedia;
  onFiles: FilesBridge;
  captionMaxLength: number;
  altMaxLength: number;
  children: ReactNode;
}

/**
 * Gives media nodes their uploads and links, and connects the editor's paste
 * and drop handlers (`onFiles`) to them.
 */
export function TextEditorMediaProvider({
  editor,
  media,
  onFiles,
  captionMaxLength,
  altMaxLength,
  children,
}: TextEditorMediaProviderProps) {
  const texts = useEditorTexts<MediaTexts>();
  const locale = useEditorLocale();
  const [uploads] = useState(() => new Uploads());

  useEffect(() => () => uploads.dispose(), [uploads]);

  const controller = useMemo<MediaController>(() => {
    /** A size in megabytes, unit and all, in the editor's locale ("20 MB"). */
    const megabytes = (bytes: number) =>
      formatNumber(locale, bytes / 1024 ** 2, {
        style: 'unit',
        unit: 'megabyte',
        maximumFractionDigits: 0,
      });

    /** The file's kind if `accept` takes it, within its size; tells the author otherwise. */
    const check = (file: File, only?: MediaKind): MediaKind | null => {
      const kind = kindOf(media.accept, file.type);
      const accept = kind ? media.accept[kind] : undefined;

      if (!kind || !accept || (only && kind !== only)) {
        toast.error(texts.wrongType(file.name));
        return null;
      }

      if (file.size > accept.maxSize) {
        toast.error(texts.fileTooBig(megabytes(accept.maxSize)), { description: file.name });
        return null;
      }

      return kind;
    };

    /**
     * One toast for the files sent together: "Uploading 3 files…" while any is on its way,
     * then how many arrived. A file that failed says so in its own error toast; a batch
     * that brought nothing (cancelled, failed) takes its toast away.
     */
    const batch = (count: number) => {
      const id = toast.loading(texts.uploadingFiles(count));
      let left = count;
      let arrived = 0;

      return (fileId: string | null) => {
        left -= 1;
        arrived += fileId ? 1 : 0;

        if (left > 0) {
          return;
        }

        if (arrived > 0) {
          toast.update(id, {
            type: 'success',
            title: texts.uploadedFiles(arrived),
          });
        } else {
          toast.dismiss(id);
        }
      };
    };

    /** Uploads into the node marked with `uploadId`; `done` gets the file id, or null. */
    const send = (
      file: File,
      kind: MediaKind,
      uploadId: string,
      done: (fileId: string | null) => void,
    ) => {
      const abort = new AbortController();
      const preview = URL.createObjectURL(file);
      const upload = { progress: 0, preview, cancel: () => abort.abort() };
      uploads.set(uploadId, upload);
      void media
        .upload(file, {
          kind,
          contentType: file.type,
          signal: abort.signal,
          onProgress: (progress) => uploads.set(uploadId, { ...upload, progress }),
        })
        .then((result) => {
          uploads.set(uploadId, null);
          if ('fileId' in result) {
            uploads.keepPreview(result.fileId, preview);
            done(result.fileId);
          } else {
            URL.revokeObjectURL(preview);
            if (result.error) {
              toast.error(result.error, { description: file.name });
            }
            done(null);
          }
        });
    };

    const update = (uploadId: string, attrs: (old: Record<string, unknown>) => object | null) => {
      if (!editor || editor.isDestroyed) {
        return;
      }
      const pos = findUpload(editor, uploadId);
      if (pos === null) {
        return;
      }
      const node = editor.state.doc.nodeAt(pos)!;
      const next = attrs(node.attrs);
      editor.view.dispatch(
        next
          ? editor.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, ...next })
          : editor.state.tr.delete(pos, pos + node.nodeSize),
      );
    };

    return {
      media,
      uploads,
      captionMaxLength,
      altMaxLength,
      insertFiles: (files, pos) => {
        if (!editor) {
          return;
        }
        const checked = [...files].flatMap((file) => {
          const kind = check(file);
          return kind ? [{ file, kind }] : [];
        });
        const arrived = checked.length > 0 ? batch(checked.length) : null;
        for (const { file, kind } of checked) {
          const uploadId = crypto.randomUUID();

          // The kind is the node's name.
          insertMedia(editor, { type: kind, attrs: { fileId: null, uploadId } }, pos);
          send(file, kind, uploadId, (fileId) => {
            update(uploadId, () => (fileId ? { fileId, uploadId: null } : null));
            arrived?.(fileId);
          });
        }
      },
      replaceFile: (getPos, file) => {
        const pos = getPos();
        const node = pos === undefined ? null : editor?.state.doc.nodeAt(pos);
        if (!editor || pos === undefined || !node) {
          return;
        }
        const kind = check(file, node.type.name as MediaKind);

        if (!kind) {
          return;
        }

        const uploadId = crypto.randomUUID();
        editor.view.dispatch(
          editor.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, uploadId }),
        );
        const arrived = batch(1);
        send(file, kind, uploadId, (fileId) => {
          update(uploadId, () => (fileId ? { fileId, uploadId: null } : { uploadId: null }));
          arrived(fileId);
        });
      },
    };
  }, [editor, media, uploads, texts, locale, captionMaxLength, altMaxLength]);

  useEffect(() => onFiles.connect(controller.insertFiles), [controller, onFiles]);

  return <MediaContext value={controller}>{children}</MediaContext>;
}
