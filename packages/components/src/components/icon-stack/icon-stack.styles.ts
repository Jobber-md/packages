import { tv } from '#/utils/tv.js';

export const iconStackStyles = tv({
  slots: {
    root: 'relative aspect-72/81',
    content: [
      'pointer-events-none absolute top-[58%] left-[71%] -translate-x-1/2 -translate-y-1/2 scale-x-90 -skew-y-26',
      'flex items-center justify-center',
    ],
    layer: '',
  },
  variants: {
    size: {
      sm: {
        root: 'w-14',
        content: '[&_svg]:size-icon-md',
      },
      md: {
        root: 'w-18',
        content: '[&_svg]:size-5',
      },
      lg: {
        root: 'w-24',
        content: '[&_svg]:size-7',
      },
      xl: {
        root: 'w-32',
        content: '[&_svg]:size-7',
      },
    },
    tone: {
      neutral: {
        root: 'text-neutral',
        content: 'text-neutral-muted',
        layer: 'fill-(--bg-neutral-subtle)',
      },
      primary: {
        root: 'text-primary',
        layer: 'fill-(--bg-primary-subtle)',
      },
      warning: {
        root: 'text-warning',
        layer: 'fill-(--bg-warning-subtle)',
      },
      // A part of a page that failed among working ones (SectionBoundary), its one use.
      danger: {
        root: 'text-danger',
        layer: 'fill-(--bg-danger-subtle)',
      },
    },
  },
  defaultVariants: {
    size: 'md',
    tone: 'neutral',
  },
});
