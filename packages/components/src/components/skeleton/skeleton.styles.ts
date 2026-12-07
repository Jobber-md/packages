import { tv } from '#/utils/tv.js';

export const skeletonStyles = tv({
  base: 'animate-pulse rounded-md bg-neutral-subtle motion-reduce:animate-none',
  variants: {
    // Where it stands in for content: the page (the default), or the brand's strip
    //, where it takes the strip's lighter layer.
    surface: {
      page: '',
      brand: 'bg-surface-brand-raised',
    },
  },
  defaultVariants: { surface: 'page' },
});

/**
 * Line height (the row) and a bar about the cap height, per text size. `xs` … `2xl` are fixed
 * lines (16 to 32 px: `sm` is text-md's 20 px line). The theme's own type takes the token's name
 * (`heading-1`, `heading-2`, `heading-3`, `body`, `text-sm`): the root sets that type and each
 * line is one of its lines (`h-lh`), so the fluid headings and body text keep their height
 * at every width of the content column.
 */
export const textSkeletonStyles = tv({
  slots: {
    root: 'flex w-full flex-col',
    line: 'flex items-center',
    bar: 'w-full rounded-sm',
  },
  variants: {
    size: {
      xs: { line: 'h-4', bar: 'h-2.5' },
      sm: { line: 'h-5', bar: 'h-3' },
      base: { line: 'h-6', bar: 'h-3.5' },
      lg: { line: 'h-7', bar: 'h-4' },
      xl: { line: 'h-7', bar: 'h-4.5' },
      '2xl': { line: 'h-8', bar: 'h-5' },
      'text-sm': { root: 'text-sm', line: 'h-lh', bar: 'h-[0.85em]' },
      body: { root: 'text-body', line: 'h-lh', bar: 'h-[0.875em]' },
      'heading-3': { root: 'text-heading-3', line: 'h-lh', bar: 'h-[0.75em]' },
      'heading-2': { root: 'text-heading-2', line: 'h-lh', bar: 'h-[0.75em]' },
      'heading-1': { root: 'text-heading-1', line: 'h-lh', bar: 'h-[0.75em]' },
    },
  },
  defaultVariants: { size: 'sm' },
});

/** Heights of text inputs, selects and comboboxes (the `control` recipe is md). */
export const controlSizeStyles = tv({
  base: 'w-full rounded-md',
  variants: {
    size: { sm: 'h-control-sm', md: 'h-control-md', lg: 'h-control-lg', xl: 'h-control-xl' },
  },
  defaultVariants: { size: 'md' },
});
