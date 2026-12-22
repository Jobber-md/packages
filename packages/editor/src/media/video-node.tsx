'use client';

import { NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import type { ReactNodeViewProps } from '@tiptap/react';

import { MediaNode } from '../document/index.js';
import { EditorIcon } from '../editor-icon.js';
import { useEditorTexts } from '../editor/editor-context.js';
import type { MediaTexts } from '../editor/editor-texts.js';
import { VideoNode } from '../schema/index.js';
import {
  FileTools,
  MediaFrame,
  TextAttribute,
  Unavailable,
  UploadProgress,
  useFileSource,
  useUpload,
} from './node-parts.js';

export const EditableVideo = VideoNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(VideoView);
  },
});

function VideoView(props: ReactNodeViewProps) {
  const texts = useEditorTexts<MediaTexts>();
  const fileId = props.node.attrs['fileId'] as string | null;
  const upload = useUpload(props.node.attrs['uploadId'] as string | null);
  const source = useFileSource(fileId, upload);

  return (
    <NodeViewWrapper as="figure" data-node={MediaNode.Video}>
      <MediaFrame
        selected={props.selected}
        label={texts.video}
        tools={
          <>
            <EditorIcon name="video" slot="text-editor-media-icon" />
            <span data-slot="text-editor-media-actions">
              <FileTools props={props} kind={MediaNode.Video} />
            </span>
          </>
        }
      >
        {source.state === 'ready' ? (
          // Uploaded videos come without subtitle files yet.
          // oxlint-disable-next-line jsx-a11y/media-has-caption
          <video
            src={source.url}
            controls
            preload="metadata"
            data-slot="text-editor-media-file"
            data-uploading={upload ? '' : undefined}
          />
        ) : source.state === 'missing' || (!fileId && !upload) ? (
          <Unavailable>{fileId ? texts.missing : texts.notUploaded}</Unavailable>
        ) : (
          <div data-slot="text-editor-media-loading" />
        )}
        {upload ? <UploadProgress upload={upload} /> : null}
        <TextAttribute props={props} name="caption" label={texts.caption} />
      </MediaFrame>
    </NodeViewWrapper>
  );
}
