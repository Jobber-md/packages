/*
 * The diagram's axes, apart from diagram.tsx: that file is a client module, and a server
 * component (the playground's catalog) gets only a reference from it, not the lists.
 */
import { tones } from '#/styles/tone.js';
import type { Tone } from '#/styles/tone.js';
import type { VariantOf } from '#/variants/variant-of.js';

/** Each axis's values, for the playground's controls. */
export const diagramVariants = {
  background: ['dots', 'lines', 'none'],
  side: ['left', 'right', 'top', 'bottom'],
  tone: tones,
  variant: ['solid', 'dashed'],
  weight: ['regular', 'strong'],
  position: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
} as const;

/** What's behind the nodes: dots, a grid of lines, or nothing. */
export type DiagramBackground = VariantOf<
  'diagram',
  'background',
  (typeof diagramVariants.background)[number]
>;

/** An edge's colour, its tone's: neutral, the default, is a subtle grey. */
export type DiagramEdgeTone = Tone;

/** An edge's line: whole or dashed. */
export type DiagramEdgeVariant = VariantOf<
  'diagram',
  'variant',
  (typeof diagramVariants.variant)[number]
>;

/** An edge's line: 1.5px or 2.5px, whatever the zoom. */
export type DiagramEdgeWeight = VariantOf<
  'diagram',
  'weight',
  (typeof diagramVariants.weight)[number]
>;

/** The corner of the canvas the controls or the minimap float in. */
export type DiagramPosition = (typeof diagramVariants.position)[number];
