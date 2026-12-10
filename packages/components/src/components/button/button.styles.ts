import { ghost } from '#/styles/recipes.js';
import { tv } from '#/utils/tv.js';

/*
 * Button and IconButton are CSS now (button.css, icon-button/icon-button.css, utilities/button.css).
 * These recipes stay for the parts that still draw a button with its classes (AlertDialog's
 * answers, CopyButton, the date pickers, the audio player, the carousel, the image viewer, the
 * password and colour inputs) and for the skeletons, until each moves to CSS (docs/css-proposal.md,
 * step 3) and renders a Button or takes the look's attributes. Until then a change to the look
 * goes in both.
 */

/**
 * Height, padding and type per size (32 / 36 / 40 / 44, `--height-control-*`): the button and its
 * skeleton read the same values, and an icon button of that size is as tall.
 */
const buttonSizes = {
  sm: 'h-control-sm text-sm gap-1.5 px-control-sm',
  md: 'h-control-md text-md gap-2 px-control-md',
  lg: 'h-control-lg text-md gap-2 px-control-lg',
  // A page of one form (signing in): as tall as the tap target, beside xl fields.
  xl: 'h-control-xl text-md gap-2 px-control-xl',
};

/** Only the size and shape of a button, e.g. for ButtonSkeleton. */
export const buttonSizeStyles = tv({
  base: 'rounded-md',
  variants: { size: buttonSizes },
  defaultVariants: { size: 'md' },
});

/**
 * What every button shares, with or without text: the look, its two axes and the colours
 * of each pair. `buttonStyles` and `iconButtonStyles` extend it with their sizes, shape
 * and defaults. No radius: each sets its own.
 *
 * `variant` is how it looks: filled, tinted with its tone, the page's colour inside a border,
 * or bare until hovered. `tone` is what it means: the main action, an ordinary one, or one
 * that removes or stops something. Any tone goes with any variant.
 */
export const baseButtonStyles = tv({
  base: [
    'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap select-none',
    // On a touch screen a tap lands within 44px around it, however small it looks.
    'tap-target relative',
    // Colours follow the pointer at once; the press is a slight shrink the user feels, not watches.
    'transition-[background-color,border-color,color,scale] duration-fast ease-out active:scale-press',
    'disabled:pointer-events-none disabled:opacity-disabled data-disabled:opacity-disabled',
    // Disabled and still focusable (`focusableWhenDisabled`, aria-disabled, as under a tooltip
    // that says why): it keeps the pointer, so its tooltip opens on hover; ui-sdk ignores the press.
    'aria-disabled:cursor-not-allowed data-disabled:not-aria-disabled:pointer-events-none',
    // While an onClick's promise runs (ui-sdk's pending): the cursor says it's busy, and the
    // spinner Button puts first stands in for a leading icon.
    'data-pending:cursor-progress data-pending:[&>[data-slot=spinner]+svg]:hidden',
    // Icons inside get the medium icon size unless they set their own.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-md",
    'focus-ring',
  ],
  variants: {
    // The shape each adds whatever its tone; the colours are the pairs' below.
    variant: {
      solid: '',
      soft: '',
      outline: 'border bg-surface',
      ghost: '',
    },
    // What each adds whatever its variant: danger focuses in its own colour.
    tone: {
      primary: '',
      neutral: '',
      danger: 'focus-visible:outline-danger-focus',
    },
  },
  // The colours of each variant × tone pair.
  compoundVariants: [
    {
      variant: 'solid',
      tone: 'primary',
      class: 'bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-pressed',
    },
    // A filled button that doesn't lead: grey, a step stronger than a ghost's hover.
    {
      variant: 'solid',
      tone: 'neutral',
      class:
        'bg-neutral-subtle text-neutral hover:bg-neutral-subtle-hover active:bg-neutral-subtle-pressed',
    },
    {
      variant: 'solid',
      tone: 'danger',
      class: 'bg-danger text-on-danger hover:bg-danger-hover active:bg-danger-pressed',
    },
    // Tinted with the tone, lighter than solid and heavier than ghost: a list page's "New …".
    {
      variant: 'soft',
      tone: 'primary',
      class:
        'bg-primary-subtle text-primary hover:bg-primary-subtle-hover active:bg-primary-subtle-pressed',
    },
    // Neutral has no stronger fill than its tint: soft is the same grey as solid.
    {
      variant: 'soft',
      tone: 'neutral',
      class:
        'bg-neutral-subtle text-neutral hover:bg-neutral-subtle-hover active:bg-neutral-subtle-pressed',
    },
    {
      variant: 'soft',
      tone: 'danger',
      class:
        'bg-danger-subtle text-danger hover:bg-danger-subtle-hover active:bg-danger-subtle-pressed',
    },
    {
      variant: 'outline',
      tone: 'primary',
      class:
        'border-primary text-primary hover:bg-primary-subtle-hover active:bg-primary-subtle-pressed',
    },
    // The design's secondary button.
    {
      variant: 'outline',
      tone: 'neutral',
      class: [
        'border-control text-neutral',
        'hover:bg-neutral-subtle-hover active:bg-neutral-subtle-pressed',
      ],
    },
    // A softer destructive action than solid danger: "Disable", "Revoke".
    {
      variant: 'outline',
      tone: 'danger',
      class: [
        'border-danger text-danger',
        'hover:bg-danger-subtle-hover active:bg-danger-subtle-pressed',
      ],
    },
    {
      variant: 'ghost',
      tone: 'primary',
      class: 'text-primary hover:bg-primary-subtle-hover active:bg-primary-subtle-pressed',
    },
    {
      variant: 'ghost',
      tone: 'neutral',
      class: ghost,
    },
    {
      variant: 'ghost',
      tone: 'danger',
      class: 'text-danger hover:bg-danger-subtle-hover active:bg-danger-subtle-pressed',
    },
  ],
});

/**
 * A button's classes, also for a link or a trigger that should look like one: solid
 * and primary by default; any other look names both its variant and its tone.
 *
 * `link` is a button alone: an action that reads as a link in a run of text ("or start
 * over"), in its tone's colour and underlined as TextLink is, at the text's own size. A
 * link to a page is a TextLink.
 */
export const buttonStyles = tv({
  extend: baseButtonStyles,
  base: 'rounded-md',
  variants: {
    variant: { link: '' },
    size: buttonSizes,
  },
  compoundVariants: [
    // After the size's height, padding and type, which cn drops for these: the run of text's.
    {
      variant: 'link',
      class: [
        'h-auto rounded-sm px-0 text-[length:inherit] leading-[inherit]',
        'underline decoration-1 underline-offset-4 hover:decoration-2',
      ],
    },
    { variant: 'link', tone: 'primary', class: 'text-primary' },
    { variant: 'link', tone: 'neutral', class: 'text-neutral' },
    { variant: 'link', tone: 'danger', class: 'text-danger' },
  ],
  defaultVariants: { variant: 'solid', tone: 'primary', size: 'md' },
});
