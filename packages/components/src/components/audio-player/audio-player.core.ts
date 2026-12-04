/*
 * What AudioPlayer does without React: the time as it's written, the waveform read off the
 * file, and the rule that one recording plays at a time on a page. audio-player.tsx renders
 * the player around an <audio>.
 */

/** How many bars the waveform has: enough for a recording of a few minutes. */
const peakCount = 80;

/* Past these the file isn't decoded for its waveform (memory, time): a plain bar shows. */
const maxWaveformSeconds = 600;
const maxDecodeBytes = 40 * 1024 * 1024;

/** `1:05`, `12:30`, `1:02:09`: what a player shows, the hours only when there are some. */
export function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = String(total % 60).padStart(2, '0');

  return hours > 0
    ? `${String(hours)}:${String(minutes).padStart(2, '0')}:${rest}`
    : `${String(minutes)}:${rest}`;
}

/** Each slice's loudest sample across the channels, scaled so the loudest is 1. */
function peaksOf(buffer: AudioBuffer): number[] | null {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) =>
    buffer.getChannelData(index),
  );
  const slice = Math.max(1, Math.floor(buffer.length / peakCount));

  const peaks = Array.from({ length: peakCount }, (_, index) => {
    let loudest = 0;
    const end = Math.min(buffer.length, (index + 1) * slice);

    for (const data of channels) {
      for (let at = index * slice; at < end; at += 1) {
        loudest = Math.max(loudest, Math.abs(data[at] ?? 0));
      }
    }

    return loudest;
  });

  const top = Math.max(...peaks);

  return top > 0 ? peaks.map((peak) => peak / top) : null;
}

/** What decoding the file gives: its length, and its waveform when it's short enough. */
export interface DecodedAudio {
  duration: number;
  peaks: number[] | null;
}

/**
 * Downloads (or reads) the recording and decodes it for its waveform, in the browser's own
 * decoder. `null` when it's too large, can't be decoded or the signal aborts: the player then
 * shows a plain bar.
 */
export async function decodeAudio(
  source: string | Blob,
  signal: AbortSignal,
): Promise<DecodedAudio | null> {
  try {
    const blob =
      typeof source === 'string'
        ? await fetch(source, { signal }).then((response) => response.blob())
        : source;

    if (blob.size > maxDecodeBytes) {
      return null;
    }

    const buffer = await new OfflineAudioContext(1, 1, 44_100).decodeAudioData(
      await blob.arrayBuffer(),
    );

    if (signal.aborted) {
      return null;
    }

    return {
      duration: buffer.duration,
      peaks: buffer.duration <= maxWaveformSeconds ? peaksOf(buffer) : null,
    };
  } catch {
    return null;
  }
}

/* The recording playing on the page now: one starting pauses it. */
let playing: HTMLAudioElement | null = null;

/** Takes the page's one turn to play, pausing the recording that had it. */
export function claimPlayback(audio: HTMLAudioElement) {
  if (playing && playing !== audio) {
    playing.pause();
  }

  playing = audio;
}

/** Gives the turn back, when its player leaves the page. */
export function releasePlayback(audio: HTMLAudioElement | null) {
  if (audio && playing === audio) {
    playing = null;
  }
}

/* A file's object URL, made once per file and kept while a player shows it. */
const objectUrls = new WeakMap<Blob, { url: string; users: number }>();

/** The URL a player reads a file by: the same one for the same file. */
export function objectUrlOf(blob: Blob) {
  let entry = objectUrls.get(blob);

  if (!entry) {
    entry = { url: URL.createObjectURL(blob), users: 0 };
    objectUrls.set(blob, entry);
  }

  return entry.url;
}

/**
 * A player shows the file until the returned call: the URL is revoked once none does. The
 * revoke waits a task, so a remount (StrictMode runs effects twice) takes it back first.
 */
export function holdObjectUrl(blob: Blob) {
  objectUrlOf(blob);

  const entry = objectUrls.get(blob);

  if (entry) {
    entry.users += 1;
  }

  return () => {
    if (!entry) {
      return;
    }

    entry.users -= 1;

    setTimeout(() => {
      if (entry.users === 0 && objectUrls.get(blob) === entry) {
        URL.revokeObjectURL(entry.url);
        objectUrls.delete(blob);
      }
    });
  };
}
