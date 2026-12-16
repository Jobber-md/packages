import type { ComponentProps } from 'react';

import type { Tone } from '#/styles/tone.js';

import type { ProgressRingSize } from './progress-ring-variants.js';

/** The viewBox is 64 wide; the ring runs at its middle. */
const CENTRE = 32;

/** The gap between segments, in units of the circle's length. */
const SEGMENT_GAP = 5;

const thickness = { sm: 5, md: 6, lg: 4 } as const;

export interface ProgressRingProps extends ComponentProps<'span'> {
  /** 64, 80 or 96 px across: md by default. */
  size?: ProgressRingSize | undefined;
  /** The arc's colour: primary by default. */
  tone?: Tone | undefined;
  value: number;
  /** 100 by default. */
  max?: number;
  /** Equal pieces with gaps between them; none: one continuous ring. */
  segments?: number;
  /** A value notched across the ring. */
  mark?: number;
  /** What the next step reaches, drawn light and hidden until shown. */
  preview?: number;
}

/** The arcs of `from`…`to` (fractions of the whole), as dash patterns on a circle of `length`. */
function arc(from: number, to: number, length: number, gap: number) {
  const start = from * length + gap / 2;
  const span = Math.max(0, (to - from) * length - gap);

  return { strokeDasharray: `${span} ${length}`, strokeDashoffset: -start };
}

/**
 * A value of `max` as an arc round its content: a score, a level of a skill. Drawn in SVG on
 * the server, no script, all of it inline (it may sit in a button). `segments` cuts the ring into that many equal pieces with a gap
 * between them (a skill's levels); `mark` notches a value on it (the pass mark); `preview`
 * draws what the next step would fill in a light tone while a `group/ring` around it is
 * hovered or holds the keyboard's focus. Its content (an icon, the
 * number) sits in the middle. With `aria-label` the ring is a meter of that name for screen
 * readers, its value and range said with it ("Greeting, 3 of 5"); without one it is hidden
 * from them, for when the text beside it says the same. Its look is CSS (progress-ring.css), by
 * `data-size` and `data-tone`.
 */
export function ProgressRing({
  value,
  max = 100,
  segments,
  mark,
  preview,
  size = 'md',
  tone = 'primary',
  children,
  'aria-label': label,
  ...props
}: ProgressRingProps) {
  // A size of an app's own is drawn with the middle one's line.
  const stroke = size in thickness ? thickness[size as keyof typeof thickness] : thickness.md;
  const radius = CENTRE - stroke / 2 - 1;
  const length = 2 * Math.PI * radius;
  const clamp = (v: number) => Math.min(Math.max(v, 0), max) / max;
  const filled = clamp(value);
  const pieces = segments && segments > 1 ? segments : 1;
  const gap = pieces > 1 ? SEGMENT_GAP : 0;
  const ends = Array.from({ length: pieces }, (_, index) => [index / pieces, (index + 1) / pieces]);

  // A segmented ring fills whole pieces; a continuous one, the arc of the value.
  const parts = (from: number, to: number) =>
    pieces > 1
      ? ends.filter(([start]) => start! >= from - 1e-9 && start! < to - 1e-9)
      : to > from
        ? [[from, to]]
        : [];

  const circle = (key: string, [from, to]: number[], slot: string) => (
    <circle
      key={key}
      data-slot={slot}
      cx={CENTRE}
      cy={CENTRE}
      r={radius}
      stroke="currentColor"
      strokeLinecap={pieces > 1 ? 'butt' : 'round'}
      {...arc(from!, to!, length, gap)}
    />
  );

  const notch =
    mark === undefined
      ? null
      : (() => {
          const angle = clamp(mark) * 2 * Math.PI;
          const at = (r: number) =>
            `${CENTRE + r * Math.cos(angle)} ${CENTRE + r * Math.sin(angle)}`;

          return `M${at(radius - stroke)}L${at(radius + stroke)}`;
        })();

  return (
    <span data-slot="progress-ring" data-size={size} data-tone={tone} {...props}>
      <svg
        data-slot="progress-ring-svg"
        viewBox="0 0 64 64"
        fill="none"
        strokeWidth={stroke}
        {...(label
          ? {
              role: 'meter',
              'aria-label': label,
              'aria-valuenow': Math.min(Math.max(value, 0), max),
              'aria-valuemin': 0,
              'aria-valuemax': max,
            }
          : { 'aria-hidden': true })}
      >
        {pieces > 1 ? (
          ends.map((piece, index) => circle(`track-${index}`, piece, 'progress-ring-track'))
        ) : (
          <circle
            data-slot="progress-ring-track"
            cx={CENTRE}
            cy={CENTRE}
            r={radius}
            stroke="currentColor"
          />
        )}
        {preview !== undefined && clamp(preview) > filled
          ? parts(filled, clamp(preview)).map((piece, index) =>
              circle(`preview-${index}`, piece, 'progress-ring-preview'),
            )
          : null}
        {parts(0, filled).map((piece, index) =>
          circle(`value-${index}`, piece, 'progress-ring-indicator'),
        )}
        {notch ? (
          <path
            data-slot="progress-ring-mark"
            d={notch}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
          />
        ) : null}
      </svg>
      <span data-slot="progress-ring-content">{children}</span>
    </span>
  );
}
