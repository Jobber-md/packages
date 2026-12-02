import { mergeProps, renderElement } from '@ui-sdk/react/primitive';
import type { PartProps } from '@ui-sdk/react/primitive';

import type { Loose } from '#/sdk/loose.js';
import { mergeClass } from '#/utils/cn.js';

import { frameStyles } from './frame.styles.js';

/*
 * A frame, part by part: white panels on a grey band, as the auth pages' form stands. No
 * hooks, so server components render it.
 *
 *   <Frame>
 *     <FramePanel>…</FramePanel>
 *   </Frame>
 *
 * The panel's corners follow the frame's at any roundness (frame.styles.ts). Each part
 * renders a `<div>` or the element given as `render`, with its props and classes merged in.
 */

const styles = frameStyles();

/** A part's props: a div's, `render`, each also taking an explicit `undefined`. */
type FramePartProps = Loose<PartProps<'div'>>;

export function Frame({ className, render, ...props }: FramePartProps) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'frame' }, props, {
      className: mergeClass(styles.root(), className),
    }),
    render,
  );
}

/** A white panel of a frame: its corners one inset tighter than the frame's. */
export function FramePanel({ className, render, ...props }: FramePartProps) {
  return renderElement(
    'div',
    mergeProps({ 'data-slot': 'frame-panel' }, props, {
      className: mergeClass(styles.panel(), className),
    }),
    render,
  );
}
