'use client';

import { usePart, usePrimitive } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';
import * as HeadlessSlider from '@ui-sdk/react/slider';
import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  RotateCwIcon,
  Volume1Icon,
  Volume2Icon,
  VolumeXIcon,
} from 'lucide-react';
import { memo, useState } from 'react';

import { Button } from '#/components/button/button.js';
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
import { useLocale } from '#/locale/locale.js';
import { withSlot } from '#/sdk/with-slot.js';

import type { AudioPlayerVariant, AudioPlayerSize } from './audio-player-variants.js';
import { audioPlayer, formatTime } from './audio-player.primitive.js';
import type { AudioPlayerOptions, AudioPlayerView } from './audio-player.primitive.js';

const defaultSpeeds = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;

/*
 * Play: the solid round button; the skips: the plain ones. Their look is button.css's, which
 * reads these, with audio-player.css's sizes.
 */
const playLook = { 'data-variant': 'solid', 'data-tone': 'primary' } as const;

const skipLook = { 'data-variant': 'ghost', 'data-tone': 'neutral' } as const;

/** What the player says: English by default, each the app's own in another language. */
export interface AudioPlayerTexts {
  /** The player's name, a screen reader's and an agent's: "Recording". Name it by what it plays: "Call with Ana". */
  'aria-label'?: string | undefined;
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

export interface AudioPlayerProps extends Omit<AudioPlayerOptions, 'src'>, AudioPlayerTexts {
  /** `full` (the default): the waveform over the controls; `compact`: play, the waveform and the time in a row. */
  size?: AudioPlayerSize | undefined;
  /** `card` (the default): a card of its own; `bare`: inside another (a message's bubble). */
  variant?: AudioPlayerVariant | undefined;
  /** The recording: its address, or the file itself (a Blob), which the player reads by a URL of its own. */
  src: string | Blob;
  /** The speeds offered, `1` among them: 0.5× to 2× by default. */
  speeds?: readonly number[] | undefined;
  /**
   * The language its numbers are written in (the speed, `1,5×`, the volume, `80 %`): the
   * LocaleProvider's by default, else the page's.
   */
  locale?: string | undefined;
  className?: string | undefined;
}

/* The waveform's bars, or one bar when there is none; drawn twice, the played part clipped. */
const Bars = memo(function Bars({ peaks }: { peaks: readonly number[] | null }) {
  if (!peaks) {
    return <div data-slot="audio-player-line" />;
  }

  return (
    <>
      {peaks.map((peak, index) => (
        <div
          // The bars are a picture in a fixed order: its place is its key.
          // oxlint-disable-next-line react/no-array-index-key
          key={index}
          data-slot="audio-player-bar"
          style={{ height: `${String(Math.max(10, Math.round(peak * 100)))}%` }}
        />
      ))}
    </>
  );
});

/* The <audio>, the primitive's: its events, its file, its speed and volume. */
function AudioPlayerAudio() {
  return usePart(audioPlayer, 'audio', {}, {}, 'audio');
}

/* Play and pause, named by what a press does. */
function AudioPlayerPlay({ playLabel, pauseLabel }: { playLabel: string; pauseLabel: string }) {
  return usePart(
    audioPlayer,
    'play',
    {},
    {
      ...playLook,
      render: (props, state) => (
        <button {...props} aria-label={state.playing ? pauseLabel : playLabel} />
      ),
      children: (state) => (state.playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />),
    },
    'button',
  );
}

/* A skip back or forward; a tooltip's trigger renders it, with its own props. */
function AudioPlayerSkip({ by, ...props }: PartProps<'button'> & { by: number }) {
  return usePart(audioPlayer, 'skip', { by }, { ...props, ...skipLook }, 'button');
}

/* A skip with its tooltip, which names it to the eye as its aria-label does to the ear. */
const skip = (label: string, by: number, Icon: typeof RotateCcwIcon, disabled: boolean) => (
  <Tooltip>
    <TooltipTrigger
      render={<AudioPlayerSkip by={by} aria-label={label} aria-disabled={disabled || undefined} />}
    >
      <Icon aria-hidden />
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

/**
 * A recording's player (a call, a voice message) on the browser's own `<audio>`: a waveform
 * to seek over, play and pause, skips back and forward, the time, the speed and the volume.
 * One recording plays at a time on a page: another starting pauses it. The waveform is read
 * off the file, or given (`waveform={peaks}`, bars from 0 to 1) so the file isn't fetched
 * twice. `size="compact"` is play, the waveform and the time in a row, for a voice message;
 * `variant="bare"` drops the card, inside a bubble of its own.
 *
 * ```tsx
 * const [player] = useState(() => createAudioPlayerController());
 *
 * <AudioPlayer src={recordingUrl} controller={player} onTimeChange={setAt} />
 * <button onClick={() => player.seekAndPlay(line.start)}>…</button>
 * ```
 *
 * Its primitive (audio-player.primitive.ts, `audioPlayer`) keeps the element's state and does
 * what its controller and an agent ask: play, pause, seek, skip, the speed, the volume. The
 * keys, from any of its controls: Space plays and pauses, ← → move 5 seconds (with Shift,
 * 15), M mutes. The seek bar is a slider a screen reader reads as "1:05 of 3:20". The
 * volume opens on hover or focus over its button, which mutes when pressed. Under reduced
 * motion the playhead moves with the element's own time updates. Its texts are English,
 * each a prop.
 */
export function AudioPlayer({
  src,
  autoPlay,
  speed,
  defaultSpeed,
  onSpeedChange,
  skipSeconds = 10,
  waveform,
  size = 'full',
  variant = 'card',
  locale: given,
  onTimeChange,
  controller,
  speeds = defaultSpeeds,
  className,
  'aria-label': label = 'Recording',
  playLabel = 'Play',
  pauseLabel = 'Pause',
  backLabel = (seconds) => `Back ${String(seconds)} seconds`,
  forwardLabel = (seconds) => `Forward ${String(seconds)} seconds`,
  positionLabel = 'Position',
  positionText = (current, total) => `${current} of ${total}`,
  speedLabel: speedLabelGiven,
  volumeLabel = 'Volume',
  muteLabel = 'Mute',
  unmuteLabel = 'Unmute',
}: AudioPlayerProps) {
  const handle = usePrimitive(audioPlayer, {
    src,
    autoPlay,
    speed,
    defaultSpeed,
    onSpeedChange,
    skipSeconds,
    waveform,
    onTimeChange,
    controller,
  });
  const { api } = handle;
  const [volumeOpen, setVolumeOpen] = useState(false);
  const locale = useLocale(given);
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(locale, { style: 'percent' });
  const rateText = (rate: number) => `${number.format(rate)}×`;
  const speedLabel = speedLabelGiven ?? ((rate: number) => `Speed ${rateText(rate)}`);

  const body = (view: AudioPlayerView) => {
    const progress = view.duration ? Math.min(1, view.current / view.duration) : 0;
    const VolumeIcon =
      view.muted || view.volume === 0 ? VolumeXIcon : view.volume < 0.5 ? Volume1Icon : Volume2Icon;

    return (
      <>
        {/* A recording has no captions here: its transcript, where there is one, sits beside it. */}
        <AudioPlayerAudio />
        {size === 'compact' ? (
          <AudioPlayerPlay playLabel={playLabel} pauseLabel={pauseLabel} />
        ) : null}
        <HeadlessSlider.Slider
          data-audio-seek=""
          min={0}
          max={view.duration || 1}
          step={0.01}
          value={view.current}
          disabled={!view.duration}
          format={() => positionText(formatTime(view.current), formatTime(view.duration))}
          onValueChange={(next) => api.seek(Array.isArray(next) ? (next[0] ?? 0) : next)}
          // ui-sdk's slots are the slider's, which slider.css draws: the seek bar's parts take
          // their own (sdk/with-slot.ts), so only audio-player.css styles them.
          render={withSlot('audio-player-seek', 'div', undefined)}
        >
          <div aria-hidden data-slot="audio-player-wave">
            <Bars peaks={view.peaks} />
          </div>
          <div
            aria-hidden
            data-slot="audio-player-wave"
            data-played=""
            style={{ clipPath: `inset(0 ${String((1 - progress) * 100)}% 0 0)` }}
          >
            <Bars peaks={view.peaks} />
          </div>
          <HeadlessSlider.SliderControl
            render={withSlot('audio-player-seek-control', 'div', undefined)}
          >
            <HeadlessSlider.SliderTrack
              render={withSlot('audio-player-seek-track', 'div', undefined)}
            >
              <HeadlessSlider.SliderThumb
                aria-label={positionLabel}
                render={withSlot('audio-player-seek-thumb', 'div', undefined)}
              />
            </HeadlessSlider.SliderTrack>
          </HeadlessSlider.SliderControl>
        </HeadlessSlider.Slider>
        {size === 'compact' ? (
          <span data-slot="audio-player-time">
            {formatTime(view.current)} / {formatTime(view.duration)}
          </span>
        ) : null}
        {size === 'compact' ? null : (
          <div data-slot="audio-player-controls">
            <AudioPlayerPlay playLabel={playLabel} pauseLabel={pauseLabel} />
            {skip(backLabel(skipSeconds), -skipSeconds, RotateCcwIcon, !view.duration)}
            {skip(forwardLabel(skipSeconds), skipSeconds, RotateCwIcon, !view.duration)}
            <span data-slot="audio-player-time">
              {formatTime(view.current)} / {formatTime(view.duration)}
            </span>
            <span data-slot="audio-player-spacer" />
            <Menu>
              <MenuTrigger
                // Narrower at its sides, as wide for every speed: audio-player.css, by context.
                render={<Button variant="ghost" tone="neutral" size="sm" />}
                aria-label={speedLabel(view.speed)}
              >
                {rateText(view.speed)}
              </MenuTrigger>
              <MenuContent side="top" align="end">
                <MenuRadioGroup
                  value={String(view.speed)}
                  onValueChange={(next: string) =>
                    api.setSpeed(Number(next), { reason: 'item-press' })
                  }
                >
                  {speeds.map((option) => (
                    <MenuRadioItem
                      key={option}
                      value={String(option)}
                      // One speed is chosen at a time: the menu closes on it.
                      closeOnSelect
                    >
                      <MenuRadioItemIndicator />
                      {rateText(option)}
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
                  <Button
                    variant="ghost"
                    tone="neutral"
                    aria-label={view.muted ? unmuteLabel : muteLabel}
                    onClick={() => api.toggleMute()}
                  />
                }
              >
                <VolumeIcon aria-hidden />
              </PopoverTrigger>
              {/* A narrow column: audio-player.css, by context. */}
              <PopoverContent side="top">
                <Slider
                  orientation="vertical"
                  min={0}
                  max={1}
                  step={0.05}
                  value={view.muted ? 0 : view.volume}
                  format={{ style: 'percent' }}
                  locale={locale}
                  onValueChange={(next) =>
                    api.setVolume(Array.isArray(next) ? (next[0] ?? 0) : next)
                  }
                >
                  <SliderControl>
                    <SliderTrack>
                      <SliderIndicator />
                      <SliderThumb aria-label={volumeLabel} />
                    </SliderTrack>
                  </SliderControl>
                </Slider>
                <span data-slot="audio-player-volume-value">
                  {percent.format(view.muted ? 0 : view.volume)}
                </span>
              </PopoverContent>
            </Popover>
          </div>
        )}
      </>
    );
  };

  // Its look, read by audio-player.css; apart, as PartProps names no data-* of its own.
  const look = { 'data-size': size, 'data-variant': variant };

  return usePart(
    handle,
    'root',
    {},
    {
      'aria-label': label,
      ...look,
      ...(className !== undefined && { className }),
      children: (view: AudioPlayerView) => body(view),
    },
    'div',
  );
}
