import { tv } from '#/utils/tv.js';

export const iconTileStyles = tv({
  base: [
    'relative inline-flex shrink-0 items-center justify-center align-middle',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  variants: {
    variant: {
      outline: 'border bg-surface',
      soft: 'bg-current/10',
      solid: '',
    },
    size: {
      xs: 'size-6 [&_svg:not([class*=size-])]:size-icon-sm',
      sm: 'size-8 [&_svg:not([class*=size-])]:size-icon-md',
      md: 'size-10 [&_svg:not([class*=size-])]:size-5',
      lg: 'size-12 [&_svg:not([class*=size-])]:size-6',
      xl: 'size-14 [&_svg:not([class*=size-])]:size-7',
    },
    radius: {
      md: 'rounded-md',
      full: 'rounded-full',
    },
    tone: {
      neutral: 'border-neutral text-neutral-muted',
      primary: 'border-primary text-primary',
      warning: 'border-warning text-warning',
      danger: 'border-danger text-danger',
      success: 'border-success text-success',
      info: 'border-info text-info',
    },
  },
  compoundVariants: [
    {
      variant: 'solid',
      tone: 'neutral',
      class: 'bg-neutral text-on-neutral',
    },
    {
      variant: 'solid',
      tone: 'primary',
      class: 'bg-primary text-on-primary',
    },
    {
      variant: 'solid',
      tone: 'warning',
      class: 'bg-warning text-on-warning',
    },
    {
      variant: 'solid',
      tone: 'danger',
      class: 'bg-danger text-on-danger',
    },
    {
      variant: 'solid',
      tone: 'success',
      class: 'bg-success text-on-success',
    },
    {
      variant: 'solid',
      tone: 'info',
      class: 'bg-info text-on-info',
    },
  ],
  defaultVariants: {
    tone: 'neutral',
    variant: 'outline',
    size: 'md',
    radius: 'md',
  },
});
