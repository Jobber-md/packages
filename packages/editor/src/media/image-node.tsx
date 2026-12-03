'use client';

import { NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import type { ReactNodeViewProps } from '@tiptap/react';
import { ImageIcon, RectangleHorizontalIcon, SquareIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@jobber-space/components/utils';

import { ImageSize, MediaNode } from '../document/index.js';
import { useEditorTexts } from '../editor/editor-context.js';
import type { MediaTexts } from '../editor/editor-texts.js';
import { ImageNode } from '../schema/index.js';
import {
  FileTools,
  MediaFrame,
  NodeTool,
  TextAttribute,
  Unavailable,
  UploadProgress,
  useFileSource,
  useUpload,
} from './node-parts.js';

/** The schema's media nodes, edited through their React views. */
export const EditableImage = ImageNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(ImageView);
  },
});

const sizeIcons: Record<ImageSize, LucideIcon> = {
  small: SquareIcon,
  medium: RectangleHorizontalIcon,
  full: ImageIcon,
};

const sizeTexts = {
  small: 'imageSmall',
  medium: 'imageMedium',
  full: 'imageFull',
} as const satisfies Record<ImageSize, keyof MediaTexts>;

function ImageView(props: ReactNodeViewProps) {
  const texts = useEditorTexts<MediaTexts>();
  const fileId = props.node.attrs['fileId'] as string | null;
  const size = (props.node.attrs['size'] as ImageSize | null) ?? ImageSize.Full;
  const upload = useUpload(props.node.attrs['uploadId'] as string | null);
  const source = useFileSource(fileId, upload);

  return (
    <NodeViewWrapper as="figure" data-size={size} data-node={MediaNode.Image}>
      <MediaFrame
        selected={props.selected}
        label={texts.image}
        tools={
          <>
            {Object.values(ImageSize).map((option) => {
              const Icon = sizeIcons[option];
              return (
                <NodeTool
                  key={option}
                  label={texts[sizeTexts[option]]}
                  pressed={size === option}
                  onClick={() => props.updateAttributes({ size: option })}
                >
                  <Icon aria-hidden />
                </NodeTool>
              );
            })}
            <span className="ms-auto flex gap-0.5">
              <FileTools props={props} kind={MediaNode.Image} />
            </span>
          </>
        }
      >
        {source.state === 'ready' ? (
          // A link the app got for the file (or the upload's own copy): not for an image optimiser.
          <img
            src={source.url}
            alt={(props.node.attrs['alt'] as string) || ''}
            className={cn(upload && 'opacity-60')}
            draggable={false}
          />
        ) : source.state === 'missing' || (!fileId && !upload) ? (
          <Unavailable>{fileId ? texts.missing : texts.notUploaded}</Unavailable>
        ) : (
          <div className="aspect-video w-full animate-pulse rounded-md bg-neutral-subtle" />
        )}
        {upload ? <UploadProgress upload={upload} /> : null}
        <TextAttribute props={props} name="alt" label={texts.alt} />
        <TextAttribute props={props} name="caption" label={texts.caption} />
      </MediaFrame>
    </NodeViewWrapper>
  );
}
