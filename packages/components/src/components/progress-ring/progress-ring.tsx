import type { ComponentProps, CSSProperties } from 'react';

import type { Given } from '#/sdk/loose.js';
import type { SlotVariant } from '#/variants/variant-of.js';

import type { ProgressRingSize } from './progress-ring-variants.js';

/** The viewBox is 64 wide; the ring runs at its middle. */
const CENTRE = 32;

/** The gap between segments, in the drawing's units. */
const SEGMENT_GAP = 5;

export interface ProgressRingProps extends ComponentProps<'span'> {
  /** 80 px across without one, 64 (`sm`) or 96 (`lg`). */
  size?: Given<ProgressRingSize>;
  /** The arc's colour: primary by default. */
  tone?: Given<SlotVariant<'progress-ring', 'tone'>>;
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

/**
 * A piece of the circle, from one share of it to another, less the gap: the dashes that draw it are
 * the CSS's (required.css), as they follow the line's thickness, which is the look's.
 */
function arc(from: number, to: number, gap: number) {
  return {
    '--ui-progress-ring-from': from,
    '--ui-progress-ring-to': to,
    '--ui-progress-ring-gap': gap,
  } as CSSProperties;
}

/**
 * A value of `max` as an arc round its content: a score, a level of a skill. Drawn in SVG on
 * the server, no script, all of it inline (it may sit in a button). `segments` cuts the ring into that many equal pieces with a gap
 * between them (a skill's levels); `mark` notches a value on it (the pass mark); `preview`
 * draws what the next step would fill in a light tone while a `group/ring` around it is
 * hovered or holds the keyboard's focus. Its content (an icon, the
 * number) sits in the middle. With `aria-label` the ring is a meter of that name for screen
 * readers, its value and range said with it ("Greeting, 3 of 5"); without one it is hidden
 * from them, for when the text beside it says the same. Its look is the app's CSS, by
 * `data-size` and `data-tone`; the arcs' geometry is required.css's.
 */
export function ProgressRing({
  value,
  max = 100,
  segments,
  mark,
  preview,
  size,
  tone,
  children,
  'aria-label': label,
  ...props
}: ProgressRingProps) {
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
      data-arc=""
      stroke="currentColor"
      strokeLinecap={pieces > 1 ? 'butt' : 'round'}
      style={arc(from!, to!, gap)}
    />
  );

  // From the centre out past the ring: the CSS draws the part of it that crosses the line.
  const angle = mark === undefined ? null : clamp(mark) * 2 * Math.PI;

  return (
    <span data-size={size} data-tone={tone} {...props} data-slot="progress-ring">
      <svg
        data-slot="progress-ring-svg"
        viewBox="0 0 64 64"
        fill="none"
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
          <circle data-slot="progress-ring-track" cx={CENTRE} cy={CENTRE} stroke="currentColor" />
        )}
        {preview !== undefined && clamp(preview) > filled
          ? parts(filled, clamp(preview)).map((piece, index) =>
              circle(`preview-${index}`, piece, 'progress-ring-preview'),
            )
          : null}
        {parts(0, filled).map((piece, index) =>
          circle(`value-${index}`, piece, 'progress-ring-indicator'),
        )}
        {angle !== null ? (
          <path
            data-slot="progress-ring-mark"
            d={`M${CENTRE} ${CENTRE}l${CENTRE * 2 * Math.cos(angle)} ${CENTRE * 2 * Math.sin(angle)}`}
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
