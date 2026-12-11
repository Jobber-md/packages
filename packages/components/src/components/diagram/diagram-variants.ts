/*
 * The diagram's axes, apart from diagram.tsx: that file is a client module, and a server
 * component (the playground's catalog) gets only a reference from it, not the lists.
 */

/** What's behind the nodes: dots, a grid of lines, or nothing. */
export type DiagramBackground = 'dots' | 'lines' | 'none';

/** An edge's colour, one of the kit's tones: neutral, the default, is a subtle grey. */
export type DiagramEdgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

/** An edge's line: whole or dashed. */
export type DiagramEdgeVariant = 'solid' | 'dashed';

/** An edge's line: 1.5px or 2.5px, whatever the zoom. */
export type DiagramEdgeWeight = 'regular' | 'strong';

/** The corner of the canvas the controls or the minimap float in. */
export type DiagramPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/** Each axis's values, for the playground's controls. */
export const diagramVariants = {
  background: ['dots', 'lines', 'none'],
  side: ['left', 'right', 'top', 'bottom'],
  tone: ['neutral', 'primary', 'success', 'warning', 'danger', 'info'],
  variant: ['solid', 'dashed'],
  weight: ['regular', 'strong'],
  position: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
} as const;
