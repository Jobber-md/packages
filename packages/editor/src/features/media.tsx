'use client';

import { defineEditorFeature } from '../editor/editor-feature.js';
import type { EditorFeature, EditorFeatureProviderProps } from '../editor/editor-feature.js';
import type { MediaTexts } from '../editor/editor-texts.js';
import {
  FilesBridge,
  mediaExtensions,
  MediaTools,
  TextEditorMediaProvider,
} from '../media/index.js';
import type { TextEditorMedia } from '../media/index.js';
import { media as mediaSchema } from '../schema/index.js';
import { mediaTexts } from './media-texts.js';

/** What the editor takes for its images and video. */
export interface MediaProps {
  /**
   * Where uploads go, which files are taken and how stored files are shown. Without it there
   * are no tools to add them.
   */
  media?: TextEditorMedia;
  /** The longest caption of an image or video. */
  captionMaxLength?: number;
  /** The longest alternative text of an image. */
  altMaxLength?: number;
}

function MediaFeatureProvider({
  editor,
  props: { media: given, captionMaxLength = 500, altMaxLength = 300 },
  instance,
  children,
}: EditorFeatureProviderProps<MediaProps, FilesBridge>) {
  return given ? (
    <TextEditorMediaProvider
      editor={editor}
      media={given}
      onFiles={instance}
      captionMaxLength={captionMaxLength}
      altMaxLength={altMaxLength}
    >
      {children}
    </TextEditorMediaProvider>
  ) : (
    children
  );
}

/** Images, videos and YouTube or Vimeo embeds. */
export function media(): EditorFeature<'media', MediaTexts, MediaProps> {
  return defineEditorFeature<'media', MediaTexts, MediaProps, FilesBridge>(mediaSchema(), {
    texts: mediaTexts,
    // Paste and drop reach the uploads through this; the provider fills it.
    setup: () => new FilesBridge(),
    extensions: ({ props, instance }) => (props.media ? mediaExtensions(instance) : null),
    Tools: MediaTools,
    hasTools: (props) => props.media !== undefined,
    takesImages: (props) => props.media?.accept.image !== undefined,
    Provider: MediaFeatureProvider,
  });
}
