import { tv } from '#/utils/tv.js';

/*
 * A chip: a round filter that stays pressed, in a row of them. On the grey
 * page (`surface: 'page'`) it is white with a border, pressed the primary's tint; on the
 * brand's strip (`surface: 'brand'`) its lighter layer, pressed the strip's white action,
 * as the calendar's view switch there. `md` is 32 px (a small control), `sm` 28 px.
 *
 * Its count is the number of things behind it, in the label's colour once pressed and
 * quieter before. The group is a wrapping row; a caller makes it one line that scrolls
 * sideways where there's no room (`max-md:flex-nowrap` in a ScrollFade).
 */
export const chipStyles = tv({
  slots: {
    group: 'flex min-w-0 flex-wrap gap-2',
    chip: [
      'group/chip inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap select-none',
      // A tap within 44px on a touch screen (UX-18).
      'tap-target relative',
      '[&_svg]:shrink-0',
      // Colours ease on hover and press; it also shrinks slightly while held (the
      // `pressable` recipe, in the same transition list so neither is dropped).
      'transition-[background-color,border-color,color,scale] duration-fast ease-out active:scale-press',
      'data-disabled:pointer-events-none data-disabled:opacity-disabled',
      'focus-ring',
    ],
    count: 'font-normal tabular-nums transition-colors duration-fast ease-out',
  },
  variants: {
    surface: {
      page: {
        chip: [
          'border border-neutral bg-surface text-neutral hover:bg-neutral-subtle-hover',
          'data-pressed:border-transparent data-pressed:bg-primary-subtle data-pressed:text-primary hover:data-pressed:bg-primary-subtle-hover',
        ],
        count: 'text-neutral-muted group-data-pressed/chip:text-primary',
      },
      brand: {
        chip: [
          'bg-surface-brand-raised text-on-brand hover:bg-surface-brand-raised-hover focus-visible:outline-on-brand-focus',
          'data-pressed:bg-brand-action data-pressed:text-on-brand-action hover:data-pressed:bg-brand-action-hover',
        ],
        count: 'text-on-brand-muted group-data-pressed/chip:text-on-brand-action',
      },
    },
    size: {
      sm: {
        chip: "h-7 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-icon-sm",
      },
      md: {
        chip: "h-control-sm gap-1.5 px-3 text-sm [&_svg:not([class*='size-'])]:size-icon-md",
      },
    },
  },
  defaultVariants: { surface: 'page', size: 'md' },
});
