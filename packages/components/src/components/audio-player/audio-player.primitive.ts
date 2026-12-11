import { createChange, createController, definePrimitive } from '@ui-sdk/core';
import type { ChangeDetails, PrimitiveContext } from '@ui-sdk/core';

/*
 * What AudioPlayer does without React: its primitive (audioPlayer, below) around an <audio>,
 * the time as it's written, the waveform read off the file, and the rule that one recording
 * plays at a time on a page. audio-player.tsx renders it with the kit's slider, menu and
 * popover.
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

/** What a page beside the player can do with it: a transcript's line plays from its time. */
export interface AudioPlayerController {
  play: () => void;
  pause: () => void;
  toggle: () => void;
  /** Moves the playhead to `seconds`, within the recording. */
  seek: (seconds: number) => void;
  /** Moves the playhead to `seconds` and plays from there. */
  seekAndPlay: (seconds: number) => void;
  /** Moves the playhead by `seconds`, back when negative. */
  skip: (seconds: number) => void;
  setSpeed: (speed: number) => boolean;
  /** 0 to 1. */
  setVolume: (volume: number) => void;
  setMuted: (muted: boolean) => void;
  isPlaying: () => boolean;
  /** Where the playhead is, in seconds. */
  current: () => number;
  /** How long the recording is, in seconds; 0 until it's known. */
  duration: () => number;
}

/** A handle for the player's `controller`: create it once, outside a render. */
export function createAudioPlayerController() {
  return createController<AudioPlayerController>();
}

/** Why the speed changed: the menu, or a call from code or an agent. */
export type AudioPlayerSpeedReason = 'item-press' | 'imperative';

export interface AudioPlayerOptions {
  /** The recording: its address, or the file itself. */
  src?: string | Blob | undefined;
  autoPlay?: boolean | undefined;
  speed?: number | undefined;
  defaultSpeed?: number | undefined;
  onSpeedChange?:
    | ((speed: number, details: ChangeDetails<AudioPlayerSpeedReason>) => void)
    | undefined;
  /** How far the skips and the arrow keys jump. */
  skipSeconds?: number | undefined;
  /**
   * The waveform: read off the file (`true`, the default), given (its bars' heights from 0 to
   * 1, as a server computed them once), or none (`false`, a plain bar). Given, the file is
   * not downloaded a second time to read it, which a CDN without CORS refuses anyway.
   */
  waveform?: boolean | readonly number[] | undefined;
  /** Where the playhead is, in seconds, as it moves. */
  onTimeChange?: ((seconds: number) => void) | undefined;
  controller?: AudioPlayerController | undefined;
}

/** Whether the file is decoded for its waveform: when it's asked for and not given. */
const decodes = (waveform: AudioPlayerOptions['waveform']) =>
  waveform === undefined || waveform === true;

/** The waveform the caller gave, or none. */
const givenPeaks = (waveform: AudioPlayerOptions['waveform']) =>
  Array.isArray(waveform) ? (waveform as readonly number[]) : null;

function initialState(options: AudioPlayerOptions) {
  return {
    source: options.src,
    waveform: decodes(options.waveform),
    given: givenPeaks(options.waveform),
    autoPlay: options.autoPlay ?? false,
    playing: false,
    current: 0,
    /** What the element says the length is; some files only say it once decoded. */
    metaDuration: 0,
    decodedDuration: 0,
    peaks: null as number[] | null,
    speed: options.speed ?? options.defaultSpeed ?? 1,
    volume: 1,
    muted: false,
  };
}

type AudioPlayerState = ReturnType<typeof initialState>;

/** The length to show: the element's, else the decoded file's. */
export const durationOf = (state: AudioPlayerState) =>
  Number.isFinite(state.metaDuration) && state.metaDuration > 0
    ? state.metaDuration
    : state.decodedDuration;

/* What the arrow keys move the playhead by; with Shift, the larger step. */
const keyStep = 5;
const bigKeyStep = 15;

function createApi(context: PrimitiveContext<AudioPlayerOptions, AudioPlayerState, string>) {
  const { store } = context;
  const change = createChange(context);
  const audio = () => context.element('audio') as HTMLAudioElement | null;
  let reported = 0;

  // The playhead reported as it moves: a transcript follows it.
  context.onDestroy(
    store.subscribe(() => {
      const { current } = store.get();

      if (current !== reported) {
        reported = current;
        context.options().onTimeChange?.(current);
      }
    }),
  );

  const seek = (seconds: number) => {
    const element = audio();
    const duration = durationOf(store.get());

    if (!element || !duration) {
      return;
    }

    const next = Math.min(duration, Math.max(0, seconds));

    element.currentTime = next;
    store.set({ current: next });
  };

  const play = () => {
    void audio()
      ?.play()
      .catch(() => undefined);
  };

  const pause = () => audio()?.pause();

  const api = {
    play,
    pause,
    toggle: () => (audio()?.paused === false ? pause() : play()),
    seek,
    seekAndPlay: (seconds: number) => {
      const element = audio();

      if (!element) {
        return;
      }

      // Before the length is known the element takes the time as asked, and keeps it.
      const limit = Number.isFinite(element.duration) ? element.duration : seconds;

      element.currentTime = Math.min(limit, Math.max(0, seconds));
      store.set({ current: element.currentTime });
      play();
    },
    skip: (seconds: number) => seek(store.get().current + seconds),
    setSpeed: (speed: number, details?: { reason: AudioPlayerSpeedReason; event?: Event }) =>
      change('speed', speed, details ?? { reason: 'imperative' }),
    setVolume: (volume: number) =>
      store.set({ volume: Math.min(1, Math.max(0, volume)), muted: false }),
    setMuted: (muted: boolean) => store.set({ muted }),
    toggleMute: () => store.set({ muted: !store.get().muted }),
    isPlaying: () => store.get().playing,
    current: () => store.get().current,
    duration: () => durationOf(store.get()),
    /** The player's keys, from any of its controls: Space, ← → (with Shift, further), M. */
    keydown(event: KeyboardEvent) {
      const { target } = event;
      const inSeek = target instanceof Element && target.closest('[data-audio-seek]') !== null;
      const onButton = target instanceof HTMLButtonElement;

      // A field of its own (the volume) keeps its keys; so do the shortcuts of the page.
      if (
        (target instanceof HTMLInputElement && !inSeek) ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      const by = event.shiftKey ? bigKeyStep : keyStep;

      if (event.key === ' ' && !onButton) {
        api.toggle();
      } else if (event.key === 'ArrowLeft' && (inSeek || !onButton)) {
        seek(store.get().current - by);
      } else if (event.key === 'ArrowRight' && (inSeek || !onButton)) {
        seek(store.get().current + by);
      } else if (event.key === 'm' || event.key === 'M') {
        api.toggleMute();
      } else {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
    },
  };

  return api;
}

/* Whether the playhead may follow every frame: not under reduced motion. */
const smooth = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A recording's player on the browser's <audio>, without React: the element's events kept in
 * state, its speed, volume and mute written back to it, the waveform read off the file, one
 * recording at a time on a page, and the player's keys. Its api is what a controller
 * (`createAudioPlayerController`) and an agent call: play, pause, seek, the speed, the volume.
 *
 * ```
 * Space        play, pause (not on a button, which presses)
 * ← →          5 seconds back, forward; with Shift, 15 (on the seek bar too)
 * M            mute, unmute
 * ```
 */
export const audioPlayer = definePrimitive({
  name: 'audio-player',
  options: {
    src: 'value',
    autoPlay: 'boolean',
    speed: 'number',
    defaultSpeed: 'number',
    onSpeedChange: 'callback',
    skipSeconds: 'number',
    waveform: 'value',
    onTimeChange: 'callback',
    controller: 'value',
  },
  controlled: ['speed'],
  state: initialState,
  sync: (options: AudioPlayerOptions) => ({
    source: options.src,
    waveform: decodes(options.waveform),
    given: givenPeaks(options.waveform),
    ...(options.speed === undefined ? {} : { speed: options.speed }),
  }),
  api: createApi,
  agent: { actions: ['play', 'pause', 'seek', 'skip', 'setSpeed', 'setVolume', 'setMuted'] },
  slots: (slot) => ({
    root: slot<object, AudioPlayerView>({
      state: (state) => viewOf(state),
      // A group, so its name (the component's `aria-label`) is a screen reader's and an agent's.
      attrs: (state) => ({ role: 'group', 'data-playing': state.playing ? '' : undefined }),
      // The keys are caught before the controls': the seek bar's arrows move by seconds,
      // not by its fine step.
      bind: (el, { api }) => {
        const onKeyDown = (event: KeyboardEvent) => api.keydown(event);

        el.addEventListener('keydown', onKeyDown, { capture: true });

        return () => el.removeEventListener('keydown', onKeyDown, { capture: true });
      },
    }),
    audio: slot({
      // A file's address exists in the browser alone: the element takes it in `bind`.
      attrs: (state) => ({
        preload: 'metadata',
        src: typeof state.source === 'string' ? state.source : undefined,
        autoplay: state.autoPlay ? '' : undefined,
      }),
      bind: (el, { store }) => bindAudio(el as HTMLAudioElement, store),
    }),
    play: slot<object, { playing: boolean }>({
      state: (state) => ({ playing: state.playing }),
      attrs: (state) => ({ type: 'button', 'data-playing': state.playing ? '' : undefined }),
      press: ({ api }) => api.toggle(),
    }),
    skip: slot<{ by: number }>({
      props: { by: 'number' },
      attrs: () => ({ type: 'button' }),
      press: ({ api, props }) => api.skip(props.by),
    }),
  }),
});

/** What the player's parts read: the state as it shows. */
export interface AudioPlayerView {
  playing: boolean;
  current: number;
  duration: number;
  peaks: readonly number[] | null;
  speed: number;
  volume: number;
  muted: boolean;
}

function viewOf(state: AudioPlayerState): AudioPlayerView {
  return {
    playing: state.playing,
    current: state.current,
    duration: durationOf(state),
    peaks: state.given ?? state.peaks,
    speed: state.speed,
    volume: state.volume,
    muted: state.muted,
  };
}

interface AudioStore {
  get: () => AudioPlayerState;
  set: (next: Partial<AudioPlayerState>) => void;
  subscribe: (listener: () => void) => () => void;
}

/*
 * The <audio> and the state, both ways: its events into state, the speed, volume and mute out
 * to it; its file's address; the waveform; the frames that move the playhead while it plays.
 */
function bindAudio(el: HTMLAudioElement, store: AudioStore) {
  let source: string | Blob | undefined;
  let release: (() => void) | undefined;
  let decoding: AbortController | undefined;
  let frame = 0;

  const follow = () => {
    const state = store.get();

    if (state.source !== source) {
      source = state.source;
      release?.();
      release = undefined;
      decoding?.abort();
      store.set({ current: 0, metaDuration: 0, decodedDuration: 0, peaks: null });

      if (source instanceof Blob) {
        el.src = objectUrlOf(source);
        release = holdObjectUrl(source);
      }

      if (source !== undefined && state.waveform) {
        const controller = new AbortController();

        decoding = controller;
        void decodeAudio(source, controller.signal).then((result) => {
          if (result && !controller.signal.aborted) {
            store.set({ decodedDuration: result.duration, peaks: result.peaks });
          }
        });
      }
    }

    el.defaultPlaybackRate = state.speed;
    el.playbackRate = state.speed;
    el.volume = state.volume;
    el.muted = state.muted;
  };

  const tick = () => {
    store.set({ current: el.currentTime });
    frame = requestAnimationFrame(tick);
  };

  const listeners: [string, () => void][] = [
    ['loadedmetadata', () => store.set({ metaDuration: el.duration })],
    ['durationchange', () => store.set({ metaDuration: el.duration })],
    ['timeupdate', () => store.set({ current: el.currentTime })],
    [
      'play',
      () => {
        claimPlayback(el);
        store.set({ playing: true });

        if (smooth()) {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(tick);
        }
      },
    ],
    [
      'pause',
      () => {
        cancelAnimationFrame(frame);
        store.set({ playing: false, current: el.currentTime });
      },
    ],
    ['ended', () => store.set({ playing: false })],
  ];

  for (const [type, listener] of listeners) {
    el.addEventListener(type, listener);
  }

  follow();
  const unsubscribe = store.subscribe(follow);

  return () => {
    unsubscribe();
    cancelAnimationFrame(frame);
    decoding?.abort();
    release?.();
    releasePlayback(el);

    for (const [type, listener] of listeners) {
      el.removeEventListener(type, listener);
    }
  };
}
