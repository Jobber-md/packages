import { tv } from '#/utils/tv.js';

/**
 * A link in a run of text or under a form: the brand's colour. In a run of text it is
 * underlined too (`underline="always"`, the default), so it doesn't stand apart by its colour
 * alone; one on its own line ("Forgot password?") may keep the line for hover.
 */
export const textLinkStyles = tv({
  base: 'rounded-sm font-medium text-primary underline-offset-4 focus-ring outline-none',
  variants: {
    underline: {
      always: 'underline decoration-1 hover:decoration-2',
      hover: 'hover:underline',
    },
  },
  defaultVariants: { underline: 'always' },
});
