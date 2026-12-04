import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { progressRingStyles } from './progress-ring.styles.js';

const styles = progressRingStyles();

/** The viewBox is 64 wide; the ring runs at its middle. */
const CENTRE = 32;

/** The gap between segments, in units of the circle's length. */
const SEGMENT_GAP = 5;

const thickness = { sm: 5, md: 6, lg: 4 } as const;

export interface ProgressRingProps
  extends ComponentProps<'span'>, VariantProps<typeof progressRingStyles> {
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
 * from them, for when the text beside it says the same.
 */
export function ProgressRing({
  value,
  max = 100,
  segments,
  mark,
  preview,
  size,
  tone,
  className,
  children,
  'aria-label': label,
  ...props
}: ProgressRingProps) {
  const stroke = thickness[size ?? 'md'];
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

  const circle = (key: string, [from, to]: number[], colour: string, slot?: string) => (
    <circle
      key={key}
      data-slot={slot}
      cx={CENTRE}
      cy={CENTRE}
      r={radius}
      stroke="currentColor"
      strokeLinecap={pieces > 1 ? 'butt' : 'round'}
      className={colour}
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
    <span data-slot="progress-ring" className={cn(styles.root({ size }), className)} {...props}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        strokeWidth={stroke}
        className={styles.svg()}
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
          ends.map((piece, index) => circle(`track-${index}`, piece, styles.track()))
        ) : (
          <circle
            cx={CENTRE}
            cy={CENTRE}
            r={radius}
            stroke="currentColor"
            className={styles.track()}
          />
        )}
        {preview !== undefined && clamp(preview) > filled
          ? parts(filled, clamp(preview)).map((piece, index) =>
              circle(`preview-${index}`, piece, styles.preview(), 'progress-ring-preview'),
            )
          : null}
        {parts(0, filled).map((piece, index) =>
          circle(`value-${index}`, piece, styles.indicator({ tone }), 'progress-ring-indicator'),
        )}
        {notch ? (
          <path
            d={notch}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className={styles.mark()}
          />
        ) : null}
      </svg>
      <span data-slot="progress-ring-content" className={styles.content()}>
        {children}
      </span>
    </span>
  );
}
