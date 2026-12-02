import { MediaNode } from '../document/index.js';

/*
 * Images and video in the editor: uploaded files (by the toolbar, dropped or pasted) and
 * YouTube/Vimeo links. A node keeps the file's id, not a link (`MediaNode`); where a file
 * is stored and who may see it is up to `TextEditorMedia`, which the app gives the editor.
 * While a file goes up its node shows the progress; an upload that fails takes its node
 * away again.
 */

/** The kinds of file a text holds, by the name of the node that holds them. */
export type MediaKind = typeof MediaNode.Image | typeof MediaNode.Video;

/** The files of a kind the editor takes. */
export interface MediaAccept {
  /** Their MIME types (`image/png`). */
  types: readonly string[];
  /** The largest, in bytes. */
  maxSize: number;
}

/** Where the editor's files go and how it shows them; without it the editor has no media. */
export interface TextEditorMedia {
  /** The files the editor takes, by kind: a kind left out has no tool, and its files are refused. */
  accept: Partial<Record<MediaKind, MediaAccept>>;
  /** Stores the file; its id, or `error` when it failed or was cancelled (`null`: say nothing). */
  upload: (
    file: File,
    options: {
      kind: MediaKind;
      contentType: string;
      onProgress: (progress: number) => void;
      signal: AbortSignal;
    },
  ) => Promise<{ fileId: string } | { error: string | null }>;
  /** A link to show a file the text already has; `null` when there is none. */
  resolve: (fileId: string) => Promise<string | null>;
}

/** The kind of a file by its type, among those `accept` takes; `null` for any other. */
export function kindOf(accept: TextEditorMedia['accept'], type: string): MediaKind | null {
  for (const kind of [MediaNode.Image, MediaNode.Video] as const) {
    if (accept[kind]?.types.includes(type)) {
      return kind;
    }
  }

  return null;
}

export interface Upload {
  progress: number;
  /** The file itself (a blob URL), shown until the stored one is linked. */
  preview: string;
  cancel: () => void;
}

/**
 * Uploads in progress by their node's `uploadId`, and previews by file id:
 * node views follow theirs without re-rendering the editor.
 */
export class Uploads {
  private readonly active = new Map<string, Upload>();
  private readonly previews = new Map<string, string>();
  private readonly links = new Map<string, Promise<string | null>>();
  private readonly listeners = new Set<() => void>();

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  get(uploadId: string | null): Upload | undefined {
    return uploadId ? this.active.get(uploadId) : undefined;
  }

  set(uploadId: string, upload: Upload | null): void {
    if (upload) {
      this.active.set(uploadId, upload);
    } else {
      this.active.delete(uploadId);
    }
    this.listeners.forEach((listener) => listener());
  }

  preview(fileId: string): string | undefined {
    return this.previews.get(fileId);
  }

  keepPreview(fileId: string, url: string): void {
    this.previews.set(fileId, url);
  }

  /** The stored file's link, asked for once per file. */
  link(fileId: string, resolve: TextEditorMedia['resolve']): Promise<string | null> {
    let link = this.links.get(fileId);
    if (!link) {
      link = resolve(fileId);
      this.links.set(fileId, link);
    }
    return link;
  }

  dispose(): void {
    this.active.forEach((upload) => upload.cancel());
    this.previews.forEach((url) => URL.revokeObjectURL(url));
  }
}

export interface MediaController {
  media: TextEditorMedia;
  uploads: Uploads;
  /** The longest caption, and the longest alternative text of an image. */
  captionMaxLength: number;
  altMaxLength: number;
  /** Uploads the files into new nodes, at `pos` (a drop) or the selection. */
  insertFiles: (files: readonly File[], pos?: number) => void;
  /** Uploads a file in place of the node's (same kind); the old one stays if it fails. */
  replaceFile: (getPos: () => number | undefined, file: File) => void;
}

/**
 * How the editor's paste and drop handlers (outside React) reach the uploads:
 * the editor makes one, `TextEditorMediaProvider` connects to it.
 */
export class FilesBridge {
  insert: MediaController['insertFiles'] | null = null;

  /** Connects the uploads; returns the disconnect. */
  connect(insert: MediaController['insertFiles']): () => void {
    this.insert = insert;
    return () => {
      if (this.insert === insert) {
        this.insert = null;
      }
    };
  }
}
