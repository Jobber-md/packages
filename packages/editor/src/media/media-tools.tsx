'use client';

import type { Editor } from '@tiptap/core';
import { ClapperboardIcon, ImageIcon, VideoIcon } from 'lucide-react';
import { useId, useState } from 'react';
import type { ChangeEvent } from 'react';

import { ToolbarButton } from '@jobber-space/components/toolbar';

import { MediaNode } from '../document/index.js';
import { useEditorTexts } from '../editor/editor-context.js';
import type { MediaTexts } from '../editor/editor-texts.js';
import { EditorTool } from '../editor/editor-tool.js';
import { insertMedia, useMediaController } from './media-provider.js';
import { VideoLinkDialog } from './video-link-dialog.js';

export interface MediaToolsProps {
  editor: Editor | null;
}

/**
 * The toolbar's media tools: upload an image or a video (the kinds `media.accept` takes), or
 * embed a YouTube/Vimeo link.
 */
export function MediaTools({ editor }: MediaToolsProps) {
  const texts = useEditorTexts<MediaTexts>();
  const { media, insertFiles } = useMediaController();
  const { image, video } = media.accept;
  const imageInput = useId();
  const videoInput = useId();
  const [linkOpen, setLinkOpen] = useState(false);

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = '';
    insertFiles(files);
  };

  return (
    <>
      {image ? (
        <EditorTool
          label={texts.insertImage}
          render={<ToolbarButton onClick={() => document.getElementById(imageInput)?.click()} />}
        >
          <ImageIcon aria-hidden />
        </EditorTool>
      ) : null}
      {video ? (
        <EditorTool
          label={texts.insertVideo}
          render={<ToolbarButton onClick={() => document.getElementById(videoInput)?.click()} />}
        >
          <VideoIcon aria-hidden />
        </EditorTool>
      ) : null}
      <EditorTool
        label={texts.insertEmbed}
        render={<ToolbarButton onClick={() => setLinkOpen(true)} />}
      >
        <ClapperboardIcon aria-hidden />
      </EditorTool>
      {image ? (
        <input
          id={imageInput}
          type="file"
          tabIndex={-1}
          aria-hidden
          data-slot="text-editor-file-input"
          accept={image.types.join(',')}
          multiple
          onChange={pick}
        />
      ) : null}
      {video ? (
        <input
          id={videoInput}
          type="file"
          tabIndex={-1}
          aria-hidden
          data-slot="text-editor-file-input"
          accept={video.types.join(',')}
          onChange={pick}
        />
      ) : null}
      <VideoLinkDialog
        open={linkOpen}
        onOpenChange={setLinkOpen}
        onInsert={(link) => {
          if (editor) {
            insertMedia(editor, {
              type: MediaNode.Embed,
              attrs: { ...link, caption: '' },
            });
          }
        }}
      />
    </>
  );
}
