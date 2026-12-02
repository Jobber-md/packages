import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';

import { htmlHasText } from '../editor/pasted-content.js';
import { FilesBridge } from './uploads.js';

/**
 * The images and videos among pasted or dropped files, by their type alone: one of a type
 * the text doesn't take is told so when it is inserted.
 */
function mediaOf(list: FileList | null | undefined): File[] {
  return [...(list ?? [])].filter(
    (file) => file.type.startsWith('image/') || file.type.startsWith('video/'),
  );
}

/** Paste and drop of image and video files: they upload into the text. */
export const MediaFiles = Extension.create<{ onFiles: FilesBridge }>({
  name: 'mediaFiles',
  addOptions() {
    return { onFiles: new FilesBridge() };
  },
  addProseMirrorPlugins() {
    const { onFiles } = this.options;
    return [
      new Plugin({
        key: new PluginKey('mediaFiles'),
        props: {
          handlePaste: (_view, event) => {
            const files = mediaOf(event.clipboardData?.files);
            // Text with pictures (Word, Excel, a web page) goes in as text: a file beside
            // it is a picture of the whole fragment (Excel on macOS) or one of its images.
            // A picture copied alone comes with HTML of just an <img>, and uploads.
            if (
              files.length === 0 ||
              !onFiles.insert ||
              htmlHasText(event.clipboardData?.getData('text/html') ?? '')
            ) {
              return false;
            }
            onFiles.insert(files);
            return true;
          },
          handleDrop: (view, event, _slice, moved) => {
            const files = moved ? [] : mediaOf(event.dataTransfer?.files);
            if (files.length === 0 || !onFiles.insert) {
              return false;
            }
            event.preventDefault();
            const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
            onFiles.insert(files, at?.pos);
            return true;
          },
        },
      }),
    ];
  },
});
