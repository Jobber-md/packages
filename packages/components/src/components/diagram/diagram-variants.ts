/*
 * The diagram's axes that aren't a look, and its looks' types, apart from diagram.tsx: that file is a client module, and a server
 * component (the playground's catalog) gets only a reference from it, not the lists.
 */
/** The values of an axis that isn't a look: where a part stands. An app names none of its own. */
export const diagramVariants = {
  side: ['left', 'right', 'top', 'bottom'],
  position: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
} as const;

/** The corner of the canvas the controls or the minimap float in. */
export type DiagramPosition = (typeof diagramVariants.position)[number];
