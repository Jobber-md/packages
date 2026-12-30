/*
 * The diagram's axes that aren't a look, and its looks' types, apart from diagram.tsx: that file is a client module, and a server
 * component (the playground's catalog) gets only a reference from it, not the lists.
 */
import type { SlotVariant } from '#/variants/variant-of.js';

/** The values of an axis that isn't a look: where a part stands. An app names none of its own. */
export const diagramVariants = {
  side: ['left', 'right', 'top', 'bottom'],
  position: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
} as const;

/** What's behind the nodes, by the app's names: dots in the theme, `lines`, or `none`. */
export type DiagramBackground = SlotVariant<'diagram-background', 'variant'>;

/** An edge's colour, its tone's, by the app's names: a subtle grey in the theme without one. */
export type DiagramEdgeTone = SlotVariant<'diagram-edge-drawing', 'tone'>;

/** An edge's line, by the app's names: whole in the theme, or `dashed`. */
export type DiagramEdgeVariant = SlotVariant<'diagram-edge', 'variant'>;

/**
 * An edge's thickness, by the app's names: 1.5px in the theme, or 2.5px, `strong`, whatever the
 * zoom.
 */
export type DiagramEdgeSize = SlotVariant<'diagram-edge', 'size'>;

/** The corner of the canvas the controls or the minimap float in. */
export type DiagramPosition = (typeof diagramVariants.position)[number];
