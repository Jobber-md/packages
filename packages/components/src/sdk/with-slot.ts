/*
 * A ui-sdk part keeps its own `data-slot` and overrides one passed as a prop, so a part of ours
 * built on another's (Chip on ui-sdk's Toggle, ChipGroup on its ToggleGroup) would carry that
 * part's slot, `toggle` or `toggle-group`, and a style by slot couldn't tell the two apart
 * (docs/css-proposal.md, 3.5). The element a part renders is the one thing it lets win: ui-sdk
 * puts the `render` element's props last. So the part renders through this function, which
 * writes our slot over the part's props and hands them on to the caller's own `render`, an
 * element or a function, or to the default tag.
 *
 * Checked on 0.1.0-beta.25: the part's behaviour doesn't read its slot (a click, the pressed
 * state, a TooltipTrigger's or a ToolbarButton's `render` around it, the server's HTML), and
 * `test/with-slot.test.mjs` holds it. It goes once ui-sdk says renaming through `render` is
 * supported or gives a way to name a part (vercel-labs/ui#2159).
 */
import { renderElement } from '@ui-sdk/react/primitive';
import type { RenderProp } from '@ui-sdk/react/primitive';

/** The part's `render`, with our `slot` on the element whatever the caller's `render` is. */
export function withSlot<State>(
  slot: string,
  tag: string,
  render: RenderProp<State> | undefined,
): RenderProp<State> {
  return (props, state) => renderElement(tag, { ...props, 'data-slot': slot }, render, state);
}
