import { tv } from '#/utils/tv.js';

export const progressRingStyles = tv({
  slots: {
    root: 'relative inline-flex shrink-0 items-center justify-center',
    svg: 'absolute inset-0 size-full -rotate-90',
    track: 'text-neutral-subtle opacity-30',
    preview: [
      'text-primary opacity-0 transition-opacity duration-fast',
      'group-hover/ring:opacity-35 group-has-focus-visible/ring:opacity-35',
    ],
    indicator: '',
    mark: 'text-neutral',
    content: 'relative flex items-center justify-center',
  },
  variants: {
    size: {
      sm: { root: 'size-16' },
      md: { root: 'size-20' },
      lg: { root: 'size-24' },
    },
    tone: {
      primary: { indicator: 'text-primary' },
      success: { indicator: 'text-success' },
      warning: { indicator: 'text-warning' },
      danger: { indicator: 'text-danger' },
      info: { indicator: 'text-info' },
      neutral: { indicator: 'text-neutral-muted' },
    },
  },
  defaultVariants: {
    size: 'md',
    tone: 'primary',
  },
});
