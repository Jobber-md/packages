'use client';

import * as SdkSlider from '@ui-sdk/react/slider';
import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  RotateCwIcon,
  Volume1Icon,
  Volume2Icon,
  VolumeXIcon,
} from 'lucide-react';
import {
  memo,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { KeyboardEvent, Ref } from 'react';

import { Button } from '#/components/button/button.js';
import { IconButton } from '#/components/icon-button/icon-button.js';
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
  MenuTrigger,
} from '#/components/menu/menu.js';
import { Popover, PopoverContent, PopoverTrigger } from '#/components/popover/popover.js';
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from '#/components/slider/slider.js';
import { Tooltip, TooltipContent, TooltipTrigger } from '#/components/tooltip/tooltip.js';
import { cn } from '#/utils/cn.js';

import {
  claimPlayback,
  decodeAudio,
  formatTime,
  holdObjectUrl,
  objectUrlOf,
  releasePlayback,
} from './audio-player.core.js';
import type { DecodedAudio } from './audio-player.core.js';
import { audioPlayerStyles } from './audio-player.styles.js';

const styles = audioPlayerStyles();

/* A file's URL never changes for the same file: nothing to subscribe to. */
const noSubscription = () => () => {};

const defaultSpeeds = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;

/* What the arrow keys move the playhead by; with Shift, the larger step. */
const step = 5;
const bigStep = 15;

/** What a page beside the player can ask of it: a transcript's line plays from its time. */
export interface AudioPlayerHandle {
  /** Moves the playhead to `seconds` (within the recording) and plays from there. */
  seekAndPlay: (seconds: number) => void;
  play: () => void;
  pause: () => void;
}

export interface AudioPlayerProps {
  /** The recording: its address, or the file itself (a Blob), which the player reads by a URL of its own. */
  src: string | Blob;
  ref?: Ref<AudioPlayerHandle> | undefined;
  autoPlay?: boolean | undefined;
  /** Where the playhead is, in seconds, as it moves: a transcript marks the line being said. */
  onTimeChange?: ((seconds: number) => void) | undefined;
  /** The speeds offered, `1` among them: 0.5× to 2× by default. */
  speeds?: readonly number[] | undefined;
  /** The speed, to control it (an app that keeps the one chosen last). */
  speed?: number | undefined;
  defaultSpeed?: number | undefined;
  onSpeedChange?: ((speed: number) => void) | undefined;
  /** How far the skip buttons jump, in seconds: 10 by default. */
  skipSeconds?: number | undefined;
  /** The waveform, read off the file (downloaded once more for it); `false` for a plain bar. */
  waveform?: boolean | undefined;
  className?: string | undefined;
  /** "Play" and "Pause". */
  playLabel?: string | undefined;
  pauseLabel?: string | undefined;
  /** The skips' names and tooltips: "Back 10 seconds", "Forward 10 seconds". */
  backLabel?: ((seconds: number) => string) | undefined;
  forwardLabel?: ((seconds: number) => string) | undefined;
  /** The seek bar's name, "Position", and its value as a screen reader hears it: "1:05 of 3:20". */
  positionLabel?: string | undefined;
  positionText?: ((current: string, total: string) => string) | undefined;
  /** The speed button's name: "Speed 1×". */
  speedLabel?: ((speed: number) => string) | undefined;
  /** The volume slider's name, "Volume", and its button's: "Mute", "Unmute". */
  volumeLabel?: string | undefined;
  muteLabel?: string | undefined;
  unmuteLabel?: string | undefined;
}

/* The waveform's bars, or one bar when there is none; drawn twice, the played part clipped. */
const Bars = memo(function Bars({ peaks }: { peaks: readonly number[] | null }) {
  if (!peaks) {
    return <div className={styles.line()} />;
  }

  return (
    <>
      {peaks.map((peak, index) => (
        <div
          // The bars are a picture in a fixed order: its place is its key.
          // oxlint-disable-next-line react/no-array-index-key
          key={index}
          className={styles.bar()}
          style={{ height: `${String(Math.max(10, Math.round(peak * 100)))}%` }}
        />
      ))}
    </>
  );
});

/**
 * A recording's player (a call, a voice message) on the browser's own `<audio>`: a waveform
 * read off the file to seek over, play and pause, skips back and forward, the time, the
 * speed and the volume. One recording plays at a time on a page: another starting pauses it.
 *
 * ```tsx
 * const player = useRef<AudioPlayerHandle>(null);
 *
 * <AudioPlayer src={recordingUrl} ref={player} onTimeChange={setAt} />
 * <button onClick={() => player.current?.seekAndPlay(line.start)}>…</button>
 * ```
 *
 * The keys, wherever the focus is in it: Space plays and pauses, ← → move 5 seconds (with
 * Shift, 15), M mutes. The seek bar is a slider a screen reader reads as "1:05 of 3:20".
 * The volume opens on hover or focus over its button, which mutes when pressed. Under
 * reduced motion the playhead moves with the element's own time updates, a few a second.
 * Its texts are English, each a prop.
 */
export function AudioPlayer({
  src,
  ref,
  autoPlay = false,
  onTimeChange,
  speeds = defaultSpeeds,
  speed: speedProp,
  defaultSpeed = 1,
  onSpeedChange,
  skipSeconds = 10,
  waveform = true,
  className,
  playLabel = 'Play',
  pauseLabel = 'Pause',
  backLabel = (seconds) => `Back ${String(seconds)} seconds`,
  forwardLabel = (seconds) => `Forward ${String(seconds)} seconds`,
  positionLabel = 'Position',
  positionText = (current, total) => `${current} of ${total}`,
  speedLabel = (speed) => `Speed ${String(speed)}×`,
  volumeLabel = 'Volume',
  muteLabel = 'Mute',
  unmuteLabel = 'Unmute',
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const seekRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [metaDuration, setMetaDuration] = useState(0);
  // The file's waveform, kept with the file it was read off: another file shows none until its own.
  const [read, setRead] = useState<{ src: string | Blob; result: DecodedAudio } | null>(null);
  const [ownSpeed, setOwnSpeed] = useState(defaultSpeed);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const speed = speedProp ?? ownSpeed;
  // A file's URL exists in the browser alone: none on the server and while it hydrates.
  const url = useSyncExternalStore(
    noSubscription,
    () => (typeof src === 'string' ? src : objectUrlOf(src)),
    () => (typeof src === 'string' ? src : undefined),
  );
  const decoded = waveform && read?.src === src ? read.result : null;

  // The element's duration, else the decoded one: some files only say it once decoded.
  const duration =
    Number.isFinite(metaDuration) && metaDuration > 0 ? metaDuration : (decoded?.duration ?? 0);

  useEffect(() => {
    onTimeChange?.(current);
  }, [current, onTimeChange]);

  /** Moves the playhead within the recording. */
  const seek = (seconds: number) => {
    const audio = audioRef.current;

    if (!audio || !duration) {
      return;
    }

    const next = Math.min(duration, Math.max(0, seconds));

    audio.currentTime = next;
    setCurrent(next);
  };

  const toggle = () => {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    if (audio.paused) {
      void audio.play().catch(() => undefined);
    } else {
      audio.pause();
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      seekAndPlay(seconds) {
        const audio = audioRef.current;

        if (!audio) {
          return;
        }

        const limit = Number.isFinite(audio.duration) ? audio.duration : seconds;

        audio.currentTime = Math.min(limit, Math.max(0, seconds));
        setCurrent(audio.currentTime);
        void audio.play().catch(() => undefined);
      },
      play() {
        void audioRef.current?.play().catch(() => undefined);
      },
      pause() {
        audioRef.current?.pause();
      },
    }),
    [],
  );

  // A file's URL lives while a player shows it.
  useEffect(() => (typeof src === 'string' ? undefined : holdObjectUrl(src)), [src]);

  useEffect(() => {
    if (!waveform) {
      return;
    }

    const controller = new AbortController();

    void decodeAudio(src, controller.signal).then((result) => {
      if (result) {
        setRead({ src, result });
      }
    });

    return () => controller.abort();
  }, [src, waveform]);

  useEffect(() => {
    const audio = audioRef.current;

    if (audio) {
      audio.defaultPlaybackRate = speed;
      audio.playbackRate = speed;
    }
  }, [speed]);

  useEffect(() => {
    const audio = audioRef.current;

    if (audio) {
      audio.volume = volume;
      audio.muted = muted;
    }
  }, [volume, muted]);

  // While it plays, the playhead follows every frame; under reduced motion the element's own
  // time updates (a few a second) move it.
  useEffect(() => {
    const audio = audioRef.current;

    if (!playing || !audio || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let frame = requestAnimationFrame(function tick() {
      setCurrent(audio.currentTime);
      frame = requestAnimationFrame(tick);
    });

    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useEffect(() => {
    const audio = audioRef.current;

    return () => releasePlayback(audio);
  }, []);

  const changeSpeed = (next: number) => {
    setOwnSpeed(next);
    onSpeedChange?.(next);
  };

  // The player's keys, from any of its controls: the seek bar's arrows move by seconds, not
  // by its fine step; a field elsewhere in it (the volume) keeps its own.
  const onKeyDownCapture = (event: KeyboardEvent<HTMLDivElement>) => {
    const { target } = event;
    const inSeek = seekRef.current?.contains(target as Node) ?? false;

    if (
      (target instanceof HTMLInputElement && !inSeek) ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey
    ) {
      return;
    }

    const by = event.shiftKey ? bigStep : step;

    if (event.key === ' ' && !(target instanceof HTMLButtonElement)) {
      toggle();
    } else if (event.key === 'ArrowLeft' && (inSeek || !(target instanceof HTMLButtonElement))) {
      seek(current - by);
    } else if (event.key === 'ArrowRight' && (inSeek || !(target instanceof HTMLButtonElement))) {
      seek(current + by);
    } else if (event.key === 'm' || event.key === 'M') {
      setMuted((now) => !now);
    } else {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
  };

  const progress = duration ? Math.min(1, current / duration) : 0;
  const peaks = decoded?.peaks ?? null;
  const VolumeIcon = muted || volume === 0 ? VolumeXIcon : volume < 0.5 ? Volume1Icon : Volume2Icon;
  const skip = (label: string, by: number, Icon: typeof RotateCcwIcon) => (
    <Tooltip>
      <TooltipTrigger
        render={
          <IconButton
            aria-label={label}
            className={styles.skip()}
            disabled={!duration}
            focusableWhenDisabled
            onClick={() => seek(current + by)}
          />
        }
      >
        <Icon aria-hidden />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );

  return (
    // The keys of its controls bubble up here: the player's own shortcuts.
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      data-slot="audio-player"
      className={cn(styles.root(), className)}
      onKeyDownCapture={onKeyDownCapture}
    >
      {/* A recording has no captions here: its transcript, where there is one, sits beside it. */}
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audioRef}
        src={url}
        autoPlay={autoPlay}
        preload="metadata"
        onLoadedMetadata={(event) => setMetaDuration(event.currentTarget.duration)}
        onDurationChange={(event) => setMetaDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onPlay={(event) => {
          claimPlayback(event.currentTarget);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <SdkSlider.Slider
        ref={seekRef}
        min={0}
        max={duration || 1}
        step={0.01}
        value={current}
        disabled={!duration}
        format={() => positionText(formatTime(current), formatTime(duration))}
        onValueChange={(next) => seek(Array.isArray(next) ? (next[0] ?? 0) : next)}
        className={styles.seek()}
      >
        <div aria-hidden className={styles.wave()}>
          <Bars peaks={peaks} />
        </div>
        <div
          aria-hidden
          className={cn(styles.wave(), styles.played())}
          style={{ clipPath: `inset(0 ${String((1 - progress) * 100)}% 0 0)` }}
        >
          <Bars peaks={peaks} />
        </div>
        <SdkSlider.SliderControl className={styles.seekControl()}>
          <SdkSlider.SliderTrack className={styles.seekTrack()}>
            <SdkSlider.SliderThumb aria-label={positionLabel} className={styles.seekThumb()} />
          </SdkSlider.SliderTrack>
        </SdkSlider.SliderControl>
      </SdkSlider.Slider>
      <div className={styles.controls()}>
        <IconButton
          aria-label={playing ? pauseLabel : playLabel}
          variant="solid"
          tone="primary"
          size="lg"
          rounded="full"
          disabled={!duration}
          className={styles.play()}
          onClick={toggle}
        >
          {playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}
        </IconButton>
        {skip(backLabel(skipSeconds), -skipSeconds, RotateCcwIcon)}
        {skip(forwardLabel(skipSeconds), skipSeconds, RotateCwIcon)}
        <span className={styles.time()}>
          {formatTime(current)} / {formatTime(duration)}
        </span>
        <span className={styles.spacer()} />
        <Menu>
          <MenuTrigger
            render={<Button variant="ghost" tone="neutral" size="sm" className={styles.speed()} />}
            aria-label={speedLabel(speed)}
          >
            {`${String(speed)}×`}
          </MenuTrigger>
          <MenuContent side="top" align="end">
            <MenuRadioGroup
              value={String(speed)}
              onValueChange={(next: string) => changeSpeed(Number(next))}
            >
              {speeds.map((option) => (
                <MenuRadioItem
                  key={option}
                  value={String(option)}
                  // One speed is chosen at a time: the menu closes on it.
                  closeOnSelect
                >
                  <MenuRadioItemIndicator />
                  {`${String(option)}×`}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
        <Popover
          openOnHover
          open={volumeOpen}
          onOpenChange={(next, details) => {
            // A press on the button mutes; hover and focus open the slider.
            if (details.reason === 'trigger-press') {
              details.cancel();

              return;
            }

            setVolumeOpen(next);
          }}
        >
          <PopoverTrigger
            render={
              <IconButton
                aria-label={muted ? unmuteLabel : muteLabel}
                onClick={() => setMuted((now) => !now)}
              />
            }
          >
            <VolumeIcon aria-hidden />
          </PopoverTrigger>
          <PopoverContent side="top" className={styles.volume()}>
            <Slider
              orientation="vertical"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              format={{ style: 'percent' }}
              onValueChange={(next) => {
                setVolume(Array.isArray(next) ? (next[0] ?? 0) : next);
                setMuted(false);
              }}
              className={styles.volumeSlider()}
            >
              <SliderControl>
                <SliderTrack>
                  <SliderIndicator />
                  <SliderThumb aria-label={volumeLabel} />
                </SliderTrack>
              </SliderControl>
            </Slider>
            <span className={styles.volumeValue()}>
              {`${String(Math.round((muted ? 0 : volume) * 100))}%`}
            </span>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
