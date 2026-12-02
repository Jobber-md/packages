import { tv } from '#/utils/tv.js';

/**
 * A bordered card around a radio or a checkbox, its first child: chosen, it takes the primary
 * border and the subtle primary fill. The control's ::after covers the card, so a press
 * anywhere on it is a press on the control, and the card shows the control's keyboard focus
 * in its place (the control's own ring goes: two rings would be noise).
 */
export const choiceCardStyles = tv({
  slots: {
    root: [
      'relative flex min-w-0 cursor-pointer items-start gap-3 border border-neutral bg-surface',
      // What a project may set: --choice-card-padding (12px by --density otherwise) and
      // --choice-card-radius (--radius-lg otherwise).
      'p-(--ui-choice-card-p) [--ui-choice-card-p:var(--choice-card-padding,calc(--spacing(3)*var(--density)))]',
      'rounded-(--ui-choice-card-r) [--ui-choice-card-r:var(--choice-card-radius,theme(--radius-lg))]',
      'transition-[background-color,border-color] duration-fast ease-out',
      'hover:not-has-data-checked:not-has-data-disabled:bg-neutral-subtle-hover',
      'has-data-checked:border-primary has-data-checked:bg-primary-subtle',
      'has-data-disabled:cursor-not-allowed has-data-disabled:opacity-disabled',
      'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid',
      // The control lines up with the title's first line; its ::after is the card's hit area,
      // with the card's corners.
      '[&>[data-slot=checkbox]]:mt-0.5 [&>[data-slot=radio]]:mt-0.5',
      '[&>[data-slot=radio]]:after:absolute [&>[data-slot=radio]]:after:inset-0 [&>[data-slot=radio]]:after:rounded-(--ui-choice-card-r)',
      '[&>[data-slot=checkbox]]:after:absolute [&>[data-slot=checkbox]]:after:inset-0 [&>[data-slot=checkbox]]:after:rounded-(--ui-choice-card-r)',
      '[&>[data-slot=checkbox]]:focus-visible:outline-none [&>[data-slot=radio]]:focus-visible:outline-none',
    ],
    content: 'flex min-w-0 flex-col gap-0.5',
    title: [
      'flex items-center gap-1.5 text-md font-medium text-neutral',
      "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-sm",
    ],
    description: 'text-xs text-neutral-muted',
  },
});
