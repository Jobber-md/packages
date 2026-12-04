import { control, controlSize } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

export const inputStyles = tv({
  base: control,
  variants: {
    /** The field's height: sm 32, md 36 (the default), lg 40 px by --density, as a button's. */
    size: {
      sm: controlSize.sm,
      md: controlSize.md,
      lg: controlSize.lg,
    },
  },
  defaultVariants: { size: 'md' },
});
