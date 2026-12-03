'use client';

import { NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import type { ReactNodeViewProps } from '@tiptap/react';
import { ClapperboardIcon, Trash2Icon } from 'lucide-react';

import { isVideoLink, MediaNode, videoEmbedSrc } from '../document/index.js';
import { useEditorTexts } from '../editor/editor-context.js';
import type { MediaTexts } from '../editor/editor-texts.js';
import { EmbedNode } from '../schema/index.js';
import { MediaFrame, NodeTool, TextAttribute, Unavailable } from './node-parts.js';

export const EditableEmbed = EmbedNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(EmbedView);
  },
});

function EmbedView(props: ReactNodeViewProps) {
  const texts = useEditorTexts<MediaTexts>();
  const link = { provider: props.node.attrs['provider'], videoId: props.node.attrs['videoId'] };

  return (
    <NodeViewWrapper as="figure" data-node={MediaNode.Embed}>
      <MediaFrame
        selected={props.selected}
        label={texts.embed}
        tools={
          <>
            <ClapperboardIcon className="ms-1.5 size-icon-md text-neutral-muted" aria-hidden />
            <span className="ms-auto flex gap-0.5">
              <NodeTool label={texts.remove} danger onClick={() => props.deleteNode()}>
                <Trash2Icon aria-hidden />
              </NodeTool>
            </span>
          </>
        }
      >
        {isVideoLink(link) ? (
          // The provider's own player: a sandbox would break it (it needs scripts and its origin).
          // oxlint-disable-next-line react/iframe-missing-sandbox
          <iframe
            src={videoEmbedSrc(link)}
            title={texts.embed}
            allow="fullscreen; picture-in-picture; encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <Unavailable>{texts.missing}</Unavailable>
        )}
        <TextAttribute props={props} name="caption" label={texts.caption} />
      </MediaFrame>
    </NodeViewWrapper>
  );
}
