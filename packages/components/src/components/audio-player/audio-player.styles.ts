import { tv } from '#/utils/tv.js';

/**
 * A recording's player: the waveform to seek over, and under it play, the skips, the time,
 * the speed and the volume. A card of its own, its radius a variable a project may set
 * (`--audio-player-radius`); the skips hide in a narrow one.
 */
export const audioPlayerStyles = tv({
  slots: {
    root: [
      'rounded-(--ui-audio-player-r) [--ui-audio-player-r:var(--audio-player-radius,theme(--radius-xl))]',
      '@container flex min-w-0 flex-col gap-1.5 border border-neutral bg-surface p-2',
    ],
    // The seek bar: the waveform fills it, the slider's own range input lies over it.
    seek: 'relative h-12 w-full touch-none select-none data-disabled:opacity-disabled',
    seekControl: 'absolute inset-0 rounded-md',
    seekTrack: 'absolute inset-0',
    // The playhead: a thin line, its focus a ring around the whole bar.
    seekThumb: [
      'h-full w-0.5 rounded-full bg-primary outline-none',
      'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus has-[:focus-visible]:outline-solid',
    ],
    // The bars twice: grey, then in the primary colour clipped to what has played.
    wave: 'pointer-events-none absolute inset-0 flex items-center gap-px text-neutral-subtle',
    played: 'text-primary',
    bar: 'min-w-px flex-1 rounded-full bg-current',
    // Without a waveform (a long or undecodable file): one bar.
    line: 'h-1.5 w-full rounded-full bg-current',
    controls: 'flex items-center gap-1.5',
    play: "[&_svg]:fill-current [&_svg:not([class*='size-'])]:size-icon-md",
    skip: 'hidden @sm:inline-flex',
    time: 'ms-1 shrink-0 text-xs text-neutral-muted tabular-nums',
    spacer: 'flex-1',
    speed: 'min-w-12 px-2 text-neutral-muted tabular-nums',
    volume: 'flex w-14 flex-col items-center gap-2 py-1',
    volumeSlider: 'h-36',
    volumeValue: 'text-xs text-neutral-muted tabular-nums',
  },
});
