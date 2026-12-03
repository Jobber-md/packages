import { builtInFeature } from '../features.js';
import type { TextFeature } from '../features.js';
import { EmbedNode } from '../nodes/embed.js';
import { ImageNode } from '../nodes/image.js';
import { VideoNode } from '../nodes/video.js';

/** Images, videos and YouTube or Vimeo embeds. */
export function media(): TextFeature<'media'> {
  return builtInFeature('media', [ImageNode, VideoNode, EmbedNode]);
}
