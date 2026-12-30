import type { Look } from '#/variants/variant-of.js';

import type { Given } from './loose.js';

/** The axes a part may be given, whatever its slot: the values are the app's, checked by `Look`. */
type LookProps = { [Axis in keyof Look<string>]?: Given<string> };

/** What the axes are on the element, each written by its name. */
export interface LookAttributes {
  'data-variant': Given<string>;
  'data-tone': Given<string>;
  'data-size': Given<string>;
  'data-layout': Given<string>;
}

/**
 * A part's props with its look (`variant`, `tone`, `size`, `layout`) as the attributes the app's
 * CSS goes by. An axis it isn't given is written as `undefined`: drawn as another part's element
 * (`<Button variant="solid" render={<Badge />}>`), the part would keep that one's look otherwise.
 * An axis of the app's own is an attribute already (`data-density`) and stays as it is.
 */
export function withLook<Props extends LookProps>({
  variant,
  tone,
  size,
  layout,
  ...props
}: Props): Omit<Props, keyof LookProps> & LookAttributes {
  return {
    ...props,
    'data-variant': variant,
    'data-tone': tone,
    'data-size': size,
    'data-layout': layout,
  };
}
