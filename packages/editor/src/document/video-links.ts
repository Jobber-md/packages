import { VideoProvider } from './names.js';

/*
 * YouTube and Vimeo videos, embedded by their id. Plain string work: this runs without the
 * DOM and without Node's URL.
 */

/** A video to embed: what an embed node stores. */
export interface VideoLink {
  provider: VideoProvider;
  videoId: string;
}

const YOUTUBE_ID = /^[\w-]{11}$/;

const VIMEO_ID = /^\d{6,12}$/;

/**
 * The video a YouTube or Vimeo link points at (watch, short, embed and youtu.be links;
 * vimeo.com and player.vimeo.com), or `null` for anything else.
 */
export function parseVideoLink(input: string): VideoLink | null {
  const match = /^https?:\/\/([^/?#]+)([^?#]*)(?:\?([^#]*))?/i.exec(input.trim());

  if (!match) {
    return null;
  }

  const host = match[1]!.toLowerCase().replace(/^(www\.|m\.)/, '');
  const parts = match[2]!.split('/').filter(Boolean);
  const query = new Map(
    (match[3] ?? '').split('&').map((pair): [string, string] => {
      const [key = '', value = ''] = pair.split('=');
      return [key, value];
    }),
  );

  if (host === 'youtu.be') {
    return youtube(parts[0]);
  }

  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (parts[0] === 'watch') {
      return youtube(query.get('v'));
    }

    if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
      return youtube(parts[1]);
    }

    return null;
  }

  if (host === 'vimeo.com') {
    return vimeo(parts.find((part) => VIMEO_ID.test(part)));
  }

  if (host === 'player.vimeo.com' && parts[0] === 'video') {
    return vimeo(parts[1]);
  }

  return null;
}

/** Whether a node's `provider` and `videoId` are a video that can be embedded. */
export function isVideoLink(value: { provider?: unknown; videoId?: unknown }): value is VideoLink {
  return (
    (value.provider === VideoProvider.YouTube &&
      typeof value.videoId === 'string' &&
      YOUTUBE_ID.test(value.videoId)) ||
    (value.provider === VideoProvider.Vimeo &&
      typeof value.videoId === 'string' &&
      VIMEO_ID.test(value.videoId))
  );
}

/**
 * The player's address: youtube-nocookie.com (no cookies until play) and Vimeo with
 * `dnt=1` (no tracking).
 */
export function videoEmbedSrc(link: VideoLink): string {
  return link.provider === VideoProvider.YouTube
    ? `https://www.youtube-nocookie.com/embed/${link.videoId}?rel=0`
    : `https://player.vimeo.com/video/${link.videoId}?dnt=1`;
}

function youtube(id: string | undefined): VideoLink | null {
  return id && YOUTUBE_ID.test(id) ? { provider: VideoProvider.YouTube, videoId: id } : null;
}

function vimeo(id: string | undefined): VideoLink | null {
  return id && VIMEO_ID.test(id) ? { provider: VideoProvider.Vimeo, videoId: id } : null;
}
