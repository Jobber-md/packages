/*
 * The kit's shared scales: what its components read where an app sets nothing for one of them, and
 * what an app's `scales` may set (`defineTheme`). Values are in styles/tokens.css. Left out: the
 * colours, which are computed (`light`, `dark`), the dials, which have keys of their own, and the
 * animations, which need their keyframes. test/app-theme.test.mjs holds the list and tokens.css
 * the same.
 */
export const scaleTokens = [
  'font-scale',
  'font-family-sans',
  'font-family-mono',

  'radius-sm',
  'radius-md',
  'radius-lg',
  'radius-xl',
  'radius-pill',

  'height-control-sm',
  'height-control-md',
  'height-control-lg',
  'height-control-xl',
  'size-control-sm',
  'size-control-md',
  'size-control-lg',
  'size-control-xl',
  'padding-control-sm',
  'padding-control-md',
  'padding-control-lg',
  'padding-control-xl',
  'margin-control-icon',
  'gap-control-xs',
  'gap-control-sm',
  'gap-control-md',

  'padding-surface-2xs',
  'padding-surface-xs',
  'padding-surface-sm',
  'padding-surface-md',
  'padding-surface-lg',
  'padding-surface-xl',

  'size-icon-xs',
  'size-icon-sm',
  'size-icon-md',
  'size-icon-lg',

  'text-2xs',
  'text-2xs--line-height',
  'text-xs',
  'text-xs--line-height',
  'text-sm',
  'text-sm--line-height',
  'text-md',
  'text-md--line-height',
  'text-lg',
  'text-lg--line-height',
  'text-xl',
  'text-xl--line-height',
  'text-heading-1',
  'text-heading-1--line-height',
  'text-heading-1--letter-spacing',
  'text-heading-1--font-weight',
  'text-heading-2',
  'text-heading-2--line-height',
  'text-heading-2--letter-spacing',
  'text-heading-2--font-weight',
  'text-heading-3',
  'text-heading-3--line-height',
  'text-heading-3--letter-spacing',
  'text-heading-3--font-weight',
  'text-body',
  'text-body--line-height',
  'text-body--font-weight',

  'height-tap',
  'height-nav',
  'height-nav-phone',
  'width-sidebar',
  'width-search',
  'container-measure',
  'max-height-sheet',

  'elevation-raised',
  'elevation-overlay',
  'elevation-sheet',

  'ease-out',
  'ease-in-out',
  'ease-drawer',
  'ease-spring',
  'transition-duration-fast',
  'transition-duration-normal',
  'transition-duration-slow',
  'scale-press',
  'opacity-disabled',
] as const;

/** A step of one of the kit's shared scales, by its name without dashes: `height-control-md`. */
export type ScaleToken = (typeof scaleTokens)[number];
