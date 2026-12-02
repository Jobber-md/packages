import { EditableEmbed } from './embed-node.js';
import { EditableImage } from './image-node.js';
import { MediaFiles } from './media-files.js';
import type { FilesBridge } from './uploads.js';
import { EditableVideo } from './video-node.js';

/** The editor's media extensions; `onFiles` is filled by `TextEditorMediaProvider`. */
export function mediaExtensions(onFiles: FilesBridge) {
  return [EditableImage, EditableVideo, EditableEmbed, MediaFiles.configure({ onFiles })];
}
