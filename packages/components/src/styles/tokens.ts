import type { ColorToken } from '../theme/color-tokens.js';

/*
 * The theme's manifest: which of the kit's tokens Tailwind offers as utilities, under which key,
 * and the selectors of the kit's two variants. The values are the kit's own, in tokens.css (the
 * sizes, the type, the motion) and themes/default.css (the colours): this file only names them.
 * scripts/bridge.mjs writes bridge.css and codemod/cn.config.mjs from it, and
 * test/bridge.test.mjs holds the three the same.
 */

/**
 * Tailwind's own scales the theme drops, so what's left is the design's: its palette, radii, type
 * sizes and shadows. `--text-*` also clears `--text-color-*`, so it comes first.
 */
export const resets = [
  'color-*',
  'text-*',
  'radius-*',
  'shadow-*',
  'inset-shadow-*',
  'drop-shadow-*',
  'text-shadow-*',
] as const;

/**
 * A key of Tailwind's theme and the kit's custom property it reads, both without `--`:
 * `bg-surface` is `background-color-surface`, reading `--surface`. A token that lives only in
 * Tailwind's namespace keeps its name as the kit's own (`radius-md` reads `--radius-md`), so no
 * variable an app reads is renamed.
 */
export type ThemeKey = readonly [key: string, token: ColorToken | (string & {})];

/** Every key the bridge writes, in its order. */
export const themeKeys: readonly ThemeKey[] = [
  /* Surface */
  ['background-color-surface', 'surface'],
  ['background-color-surface-overlay', 'surface-overlay'],
  ['background-color-surface-page', 'surface-page'],
  ['background-color-surface-page-brand', 'surface-page-brand'],
  ['background-color-surface-muted', 'surface-muted'],
  ['background-color-surface-inverse', 'surface-inverse'],
  ['background-color-backdrop', 'backdrop'],
  /* The brand panel, a lighter layer on it, its action */
  ['background-color-surface-brand', 'surface-brand'],
  ['background-color-surface-brand-glow', 'surface-brand-glow'],
  ['background-color-surface-brand-raised', 'surface-brand-raised'],
  ['background-color-surface-brand-raised-hover', 'surface-brand-raised-hover'],
  ['background-color-brand-action', 'bg-brand-action'],
  ['background-color-brand-action-hover', 'bg-brand-action-hover'],

  /* The brand panel's glow (tokens.css) */
  ['background-image-brand-glow', 'background-image-brand-glow'],

  /* Text */
  ['text-color-neutral', 'text-neutral'],
  ['text-color-neutral-muted', 'text-neutral-muted'],
  ['text-color-neutral-subtle', 'text-neutral-subtle'],
  ['text-color-inverse', 'text-inverse'],
  ['text-color-primary', 'text-primary'],
  ['text-color-primary-hover', 'text-primary-hover'],
  ['text-color-primary-pressed', 'text-primary-pressed'],
  ['text-color-danger', 'text-danger'],
  ['text-color-success', 'text-success'],
  ['text-color-warning', 'text-warning'],
  ['text-color-info', 'text-info'],
  ['text-color-on-neutral', 'text-on-neutral'],
  ['text-color-on-primary', 'text-on-primary'],
  ['text-color-on-danger', 'text-on-danger'],
  ['text-color-on-success', 'text-on-success'],
  ['text-color-on-warning', 'text-on-warning'],
  ['text-color-on-info', 'text-on-info'],
  ['text-color-on-brand', 'text-on-brand'],
  ['text-color-on-brand-muted', 'text-on-brand-muted'],
  ['text-color-on-brand-action', 'text-on-brand-action'],
  ['text-color-on-accent-teal', 'text-on-accent-teal'],
  ['text-color-on-accent-purple', 'text-on-accent-purple'],
  ['text-color-on-accent-blue', 'text-on-accent-blue'],
  ['text-color-on-accent-peach', 'text-on-accent-peach'],
  ['text-color-on-accent-coral', 'text-on-accent-coral'],
  ['text-color-on-accent-rose', 'text-on-accent-rose'],

  /* Solid fill */
  ['background-color-neutral', 'bg-neutral'],
  ['background-color-neutral-hover', 'bg-neutral-hover'],
  ['background-color-neutral-pressed', 'bg-neutral-pressed'],
  ['background-color-primary', 'bg-primary'],
  ['background-color-primary-hover', 'bg-primary-hover'],
  ['background-color-primary-pressed', 'bg-primary-pressed'],
  ['background-color-danger', 'bg-danger'],
  ['background-color-danger-hover', 'bg-danger-hover'],
  ['background-color-danger-pressed', 'bg-danger-pressed'],
  ['background-color-success', 'bg-success'],
  ['background-color-success-hover', 'bg-success-hover'],
  ['background-color-success-pressed', 'bg-success-pressed'],
  ['background-color-warning', 'bg-warning'],
  ['background-color-warning-hover', 'bg-warning-hover'],
  ['background-color-warning-pressed', 'bg-warning-pressed'],
  ['background-color-info', 'bg-info'],
  ['background-color-info-hover', 'bg-info-hover'],
  ['background-color-info-pressed', 'bg-info-pressed'],

  /* Subtle fill */
  ['background-color-neutral-subtle', 'bg-neutral-subtle'],
  ['background-color-neutral-subtle-hover', 'bg-neutral-subtle-hover'],
  ['background-color-neutral-subtle-pressed', 'bg-neutral-subtle-pressed'],
  ['background-color-primary-subtle', 'bg-primary-subtle'],
  ['background-color-primary-subtle-hover', 'bg-primary-subtle-hover'],
  ['background-color-primary-subtle-pressed', 'bg-primary-subtle-pressed'],
  ['background-color-danger-subtle', 'bg-danger-subtle'],
  ['background-color-danger-subtle-hover', 'bg-danger-subtle-hover'],
  ['background-color-danger-subtle-pressed', 'bg-danger-subtle-pressed'],
  ['background-color-success-subtle', 'bg-success-subtle'],
  ['background-color-success-subtle-hover', 'bg-success-subtle-hover'],
  ['background-color-success-subtle-pressed', 'bg-success-subtle-pressed'],
  ['background-color-warning-subtle', 'bg-warning-subtle'],
  ['background-color-warning-subtle-hover', 'bg-warning-subtle-hover'],
  ['background-color-warning-subtle-pressed', 'bg-warning-subtle-pressed'],
  ['background-color-info-subtle', 'bg-info-subtle'],
  ['background-color-info-subtle-hover', 'bg-info-subtle-hover'],
  ['background-color-info-subtle-pressed', 'bg-info-subtle-pressed'],
  ['background-color-highlight', 'bg-highlight'],

  /* Categories */
  ['background-color-accent-teal', 'bg-accent-teal'],
  ['background-color-accent-purple', 'bg-accent-purple'],
  ['background-color-accent-blue', 'bg-accent-blue'],
  ['background-color-accent-peach', 'bg-accent-peach'],
  ['background-color-accent-coral', 'bg-accent-coral'],
  ['background-color-accent-rose', 'bg-accent-rose'],
  ['background-color-accent-teal-strong', 'bg-accent-teal-strong'],
  ['background-color-accent-purple-strong', 'bg-accent-purple-strong'],
  ['background-color-accent-blue-strong', 'bg-accent-blue-strong'],
  ['background-color-accent-peach-strong', 'bg-accent-peach-strong'],

  /* A mark drawn as a fill */
  ['background-color-control', 'border-control'],

  /* Border (divide-* reads it too) */
  ['border-color-neutral', 'border-neutral'],
  ['border-color-neutral-hover', 'border-neutral-hover'],
  ['border-color-neutral-pressed', 'border-neutral-pressed'],
  ['border-color-control', 'border-control'],
  ['border-color-control-hover', 'border-control-hover'],
  ['border-color-focus', 'focus'],
  ['border-color-primary', 'border-primary'],
  ['border-color-danger', 'border-danger'],
  ['border-color-success', 'border-success'],
  ['border-color-warning', 'border-warning'],
  ['border-color-info', 'border-info'],
  ['border-color-surface', 'surface'],

  /* Focus: an outline, not a ring */
  ['outline-color-focus', 'focus'],
  ['outline-color-danger-focus', 'text-danger'],
  ['outline-color-on-brand-focus', 'focus-on-brand'],
  /* A mark that isn't a border */
  ['outline-color-primary', 'border-primary'],
  ['ring-color-primary', 'border-primary'],
  ['ring-color-neutral', 'border-control'],
  ['stroke-primary', 'border-primary'],

  /* Radii, from --roundness */
  ['radius-sm', 'radius-sm'],
  ['radius-md', 'radius-md'],
  ['radius-lg', 'radius-lg'],
  ['radius-xl', 'radius-xl'],
  ['radius-pill', 'radius-pill'],

  /* Controls, from --density */
  ['height-control-sm', 'height-control-sm'],
  ['height-control-md', 'height-control-md'],
  ['height-control-lg', 'height-control-lg'],
  ['height-control-xl', 'height-control-xl'],
  ['size-control-sm', 'size-control-sm'],
  ['size-control-md', 'size-control-md'],
  ['size-control-lg', 'size-control-lg'],
  ['size-control-xl', 'size-control-xl'],
  ['padding-control-sm', 'padding-control-sm'],
  ['padding-control-md', 'padding-control-md'],
  ['padding-control-lg', 'padding-control-lg'],
  ['padding-control-xl', 'padding-control-xl'],
  ['margin-control-icon', 'margin-control-icon'],

  /* Surfaces, from --density */
  ['padding-surface-2xs', 'padding-surface-2xs'],
  ['padding-surface-xs', 'padding-surface-xs'],
  ['padding-surface-sm', 'padding-surface-sm'],
  ['padding-surface-md', 'padding-surface-md'],
  ['padding-surface-lg', 'padding-surface-lg'],
  ['padding-surface-xl', 'padding-surface-xl'],

  /* Elevation */
  ['shadow-raised', 'elevation-raised'],
  ['shadow-overlay', 'elevation-overlay'],
  ['shadow-sheet', 'elevation-sheet'],

  /* Families */
  ['font-sans', 'font-sans'],
  ['font-mono', 'font-mono'],

  /* Type: fixed, for text inside elements of a fixed height */
  ['text-2xs', 'text-2xs'],
  ['text-2xs--line-height', 'text-2xs--line-height'],
  ['text-xs', 'text-xs'],
  ['text-xs--line-height', 'text-xs--line-height'],
  ['text-sm', 'text-sm'],
  ['text-sm--line-height', 'text-sm--line-height'],
  ['text-md', 'text-md'],
  ['text-md--line-height', 'text-md--line-height'],
  ['text-lg', 'text-lg'],
  ['text-lg--line-height', 'text-lg--line-height'],
  ['text-xl', 'text-xl'],
  ['text-xl--line-height', 'text-xl--line-height'],

  /* Type: fluid, for free text */
  ['text-heading-1', 'text-heading-1'],
  ['text-heading-1--line-height', 'text-heading-1--line-height'],
  ['text-heading-1--letter-spacing', 'text-heading-1--letter-spacing'],
  ['text-heading-1--font-weight', 'text-heading-1--font-weight'],
  ['text-heading-2', 'text-heading-2'],
  ['text-heading-2--line-height', 'text-heading-2--line-height'],
  ['text-heading-2--letter-spacing', 'text-heading-2--letter-spacing'],
  ['text-heading-2--font-weight', 'text-heading-2--font-weight'],
  ['text-heading-3', 'text-heading-3'],
  ['text-heading-3--line-height', 'text-heading-3--line-height'],
  ['text-heading-3--letter-spacing', 'text-heading-3--letter-spacing'],
  ['text-heading-3--font-weight', 'text-heading-3--font-weight'],
  ['text-body', 'text-body'],
  ['text-body--line-height', 'text-body--line-height'],
  ['text-body--font-weight', 'text-body--font-weight'],

  /* Fixed sizes */
  ['height-tap', 'height-tap'],
  ['height-nav', 'height-nav'],
  ['height-nav-phone', 'height-nav-phone'],
  ['size-icon-xs', 'size-icon-xs'],
  ['size-icon-sm', 'size-icon-sm'],
  ['size-icon-md', 'size-icon-md'],
  ['size-icon-lg', 'size-icon-lg'],
  ['gap-control-xs', 'gap-control-xs'],
  ['gap-control-sm', 'gap-control-sm'],
  ['gap-control-md', 'gap-control-md'],
  ['width-sidebar', 'width-sidebar'],
  ['width-search', 'width-search'],
  ['container-measure', 'container-measure'],
  ['max-height-sheet', 'max-height-sheet'],

  /* Motion */
  ['ease-out', 'ease-out'],
  ['ease-in-out', 'ease-in-out'],
  ['ease-drawer', 'ease-drawer'],
  ['ease-spring', 'ease-spring'],

  /* Animations, their keyframes in tokens.css */
  ['animate-progress-indeterminate', 'animate-progress-indeterminate'],
  ['animate-caret-blink', 'animate-caret-blink'],
  ['animate-typing-dot', 'animate-typing-dot'],
  ['animate-practice-rise', 'animate-practice-rise'],
  ['animate-sheet-rise', 'animate-sheet-rise'],
  ['animate-badge-stamp', 'animate-badge-stamp'],
  ['animate-practice-ring', 'animate-practice-ring'],
  ['animate-practice-talk', 'animate-practice-talk'],
  ['animate-practice-rock', 'animate-practice-rock'],
  ['animate-practice-blink', 'animate-practice-blink'],
  ['animate-practice-glance', 'animate-practice-glance'],
  ['animate-practice-pulse', 'animate-practice-pulse'],
  ['animate-practice-bob', 'animate-practice-bob'],
  ['animate-practice-drip', 'animate-practice-drip'],

  /* Motion: durations, the press, the disabled */
  ['transition-duration-fast', 'transition-duration-fast'],
  ['transition-duration-normal', 'transition-duration-normal'],
  ['transition-duration-slow', 'transition-duration-slow'],
  ['scale-press', 'scale-press'],
  ['opacity-disabled', 'opacity-disabled'],
];

/**
 * The inputs every derived token is computed from, declared in tokens.css and offered as no
 * utility: an app's CSS sets them (`--roundness: 3`).
 */
export const inputs = ['roundness', 'density', 'font-scale'] as const;

/** One selector of a variant, `&` the element, inside a media query or not. */
export interface VariantRule {
  media?: string;
  selector: string;
}

/**
 * The kit's variants, for `dark:` and `sidebar-collapsed:` in an app and in the kit's own CSS.
 *
 * `dark`: the scheme chosen on <html> (src/theme), `dark`, or `system` while the system prefers
 * dark, as ui-sdk's guide writes it ("Style by Preferences"). A light scope inside a dark one (a
 * light preview on a dark page) is left out, one level deep: a dark scope inside that light one
 * is the rare case a selector can't tell without :has().
 *
 * `sidebar-collapsed`: the sidebar's icon strip, `data-sidebar="closed"` on <html>
 * (SidebarProvider's Preferences, before the first paint), or `auto` (nothing chosen) below
 * 64rem, a tablet (sidebar.preference.ts: sidebarPreference, TABLET_QUERY); for the sidebar and
 * what is inside it. Not inside a drawer, whose menu always shows its labels, nor in a sidebar that
 * doesn't fold (`data-collapsible="none"`).
 */
export const variants: Readonly<Record<'dark' | 'sidebar-collapsed', readonly VariantRule[]>> = {
  dark: [
    {
      selector: `&:where([data-color-scheme='dark'], [data-color-scheme='dark'] *):not(
    :where(
      [data-color-scheme='dark'] [data-color-scheme='light'],
      [data-color-scheme='dark'] [data-color-scheme='light'] *
    )
  )`,
    },
    {
      media: '(prefers-color-scheme: dark)',
      selector: `&:where([data-color-scheme='system'], [data-color-scheme='system'] *):not(
    :where(
      [data-color-scheme='system'] [data-color-scheme='light'],
      [data-color-scheme='system'] [data-color-scheme='light'] *
    )
  )`,
    },
  ],
  'sidebar-collapsed': [
    {
      selector: `&:where(
    [data-sidebar='closed']
      :is([data-slot='sidebar'], [data-slot='sidebar'] *):not(
        [data-slot='drawer-content'] *,
        [data-collapsible='none'],
        [data-collapsible='none'] *
      )
  )`,
    },
    {
      media: '(width < 64rem)',
      selector: `&:where(
    [data-sidebar='auto']
      :is([data-slot='sidebar'], [data-slot='sidebar'] *):not(
        [data-slot='drawer-content'] *,
        [data-collapsible='none'],
        [data-collapsible='none'] *
      )
  )`,
    },
  ],
};
