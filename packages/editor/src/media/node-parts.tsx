'use client';

import type { ReactNodeViewProps } from '@tiptap/react';
import { ImageOffIcon, RefreshCwIcon, Trash2Icon, XIcon } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

import { IconButton } from '@jobber-space/components/icon-button';
import { Input } from '@jobber-space/components/input';
import { Progress, ProgressIndicator, ProgressTrack } from '@jobber-space/components/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';
import { cn } from '@jobber-space/components/utils';

import { formatNumber, useEditorLocale, useEditorTexts } from '../editor/editor-context.js';
import type { MediaTexts } from '../editor/editor-texts.js';
import { useMediaController } from './media-provider.js';
import type { MediaKind, Upload } from './uploads.js';

/** The node's upload, followed live. */
export function useUpload(uploadId: string | null): Upload | undefined {
  const { uploads } = useMediaController();
  return useSyncExternalStore(
    uploads.subscribe,
    () => uploads.get(uploadId),
    () => undefined,
  );
}

/** What to show for the node's file: the upload's own copy, else the stored file's link. */
export function useFileSource(fileId: string | null, upload: Upload | undefined) {
  const { media, uploads } = useMediaController();
  const [link, setLink] = useState<{ fileId: string; url: string | null } | null>(null);
  const local = upload?.preview ?? (fileId ? uploads.preview(fileId) : undefined);

  useEffect(() => {
    if (!fileId || local) {
      return;
    }
    let current = true;
    void uploads.link(fileId, media.resolve).then((url) => {
      if (current) {
        setLink({ fileId, url });
      }
    });
    return () => {
      current = false;
    };
  }, [fileId, local, media, uploads]);

  if (local) {
    return { state: 'ready' as const, url: local };
  }
  if (!fileId || link?.fileId !== fileId) {
    return { state: 'loading' as const, url: null };
  }
  return link.url
    ? { state: 'ready' as const, url: link.url }
    : { state: 'missing' as const, url: null };
}

export interface MediaFrameProps {
  selected: boolean;
  label: string;
  tools: ReactNode;
  children: ReactNode;
}

export function MediaFrame({ selected, label, tools, children }: MediaFrameProps) {
  return (
    <fieldset
      contentEditable={false}
      aria-label={label}
      data-selected={selected ? '' : undefined}
      className="flex min-w-0 flex-col gap-2 rounded-lg border border-neutral bg-surface p-2 data-selected:border-primary data-selected:outline-2 data-selected:outline-offset-2 data-selected:outline-focus data-selected:outline-solid"
    >
      <div className="flex items-center gap-0.5" data-drag-handle>
        {tools}
      </div>
      {children}
    </fieldset>
  );
}

export interface NodeToolProps {
  label: string;
  pressed?: boolean;
  danger?: boolean;
  onClick: () => void;
  children: ReactNode;
}

/** An icon button named by its tooltip (and, for screen readers, its label). */
export function NodeTool({ label, pressed, danger, onClick, children }: NodeToolProps) {
  return (
    <Tooltip type="label">
      <TooltipTrigger
        render={
          <IconButton
            type="button"
            aria-label={label}
            aria-pressed={pressed}
            tone={danger ? 'danger' : 'neutral'}
            size="sm"
            className={cn(pressed && 'bg-neutral-subtle text-neutral')}
            onClick={onClick}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export interface UploadProgressProps {
  upload: Upload;
}

export function UploadProgress({ upload }: UploadProgressProps) {
  const texts = useEditorTexts<MediaTexts>();
  const locale = useEditorLocale();

  return (
    <div className="flex items-center gap-2">
      <Progress
        value={Math.round(upload.progress * 100)}
        aria-label={texts.uploading}
        className="flex-1"
      >
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <span className="text-xs text-neutral-muted tabular-nums">
        {formatNumber(locale, upload.progress, { style: 'percent' })}
      </span>
      <NodeTool label={texts.cancelUpload} onClick={upload.cancel}>
        <XIcon aria-hidden />
      </NodeTool>
    </div>
  );
}

export interface FileToolsProps {
  props: ReactNodeViewProps;
  kind: MediaKind;
}

/** The node's "replace" and "remove" tools, with the file picker replacing takes. */
export function FileTools({ props, kind }: FileToolsProps) {
  const texts = useEditorTexts<MediaTexts>();
  const { media, replaceFile } = useMediaController();
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <NodeTool label={texts.replace} onClick={() => input.current?.click()}>
        <RefreshCwIcon aria-hidden />
      </NodeTool>
      <NodeTool label={texts.remove} danger onClick={() => props.deleteNode()}>
        <Trash2Icon aria-hidden />
      </NodeTool>
      <input
        ref={input}
        type="file"
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        accept={media.accept[kind]?.types.join(',')}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) {
            replaceFile(props.getPos, file);
          }
        }}
      />
    </>
  );
}

export interface TextAttributeProps {
  props: ReactNodeViewProps;
  name: 'alt' | 'caption';
  label: string;
}

/** The node's alternative text or caption, up to the editor's limit for it. */
export function TextAttribute({ props, name, label }: TextAttributeProps) {
  const { captionMaxLength, altMaxLength } = useMediaController();
  const maxLength = name === 'alt' ? altMaxLength : captionMaxLength;

  return (
    <Input
      value={(props.node.attrs[name] as string | null) ?? ''}
      onChange={(event) => props.updateAttributes({ [name]: event.target.value })}
      placeholder={label}
      aria-label={label}
      maxLength={maxLength}
      className="h-8 text-md"
    />
  );
}

export interface UnavailableProps {
  children: ReactNode;
}

export function Unavailable({ children }: UnavailableProps) {
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-md bg-neutral-subtle text-md text-neutral-muted">
      <ImageOffIcon className="size-5" aria-hidden />
      {children}
    </div>
  );
}
