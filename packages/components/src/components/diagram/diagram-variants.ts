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

/** What's behind the nodes, by the app's names: say, `lines`, or `none`. */
export type DiagramBackground = SlotVariant<'diagram-background', 'variant'>;

/** An edge's colour, its tone's, by the app's names. */
export type DiagramEdgeTone = SlotVariant<'diagram-edge-drawing', 'tone'>;

/** An edge's line, by the app's names: say, `dashed`. */
export type DiagramEdgeVariant = SlotVariant<'diagram-edge', 'variant'>;

/** An edge's thickness, by the app's names. */
export type DiagramEdgeSize = SlotVariant<'diagram-edge', 'size'>;

/** The corner of the canvas the controls or the minimap float in. */
export type DiagramPosition = (typeof diagramVariants.position)[number];
