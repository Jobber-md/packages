/*
 * Written by scripts/component-tokens.mjs from the components' CSS, never by hand.
 */

/** A custom property an app may set for one component, on the page or on any element around it. */
export interface ComponentToken {
  /** Its name without dashes: `button-height-md`. */
  name: string;
  /** Whose it is, a variant or a part of it included: `button`, `button-outline`, `card-title`. */
  component: string;
  /**
   * What the component takes where an app sets nothing: one value, or several where it depends on
   * the size, the tone or the part that reads it.
   */
  defaults: readonly string[];
}

/** Every custom property an app may set on one component (README, "Component tokens"). */
export const componentTokens: readonly ComponentToken[] = [
  { name: 'accordion-border', component: 'accordion', defaults: ['var(--border-neutral)'] },
  { name: 'accordion-border-width', component: 'accordion', defaults: ['1px'] },
  { name: 'accordion-content-font-size', component: 'accordion-content', defaults: ['var(--text-md)'] },
  { name: 'accordion-content-line-height', component: 'accordion-content', defaults: ['var(--text-md--line-height)'] },
  { name: 'accordion-content-padding-block', component: 'accordion-content', defaults: ['0.75rem'] },
  { name: 'accordion-content-text', component: 'accordion-content', defaults: ['var(--text-neutral-muted)'] },
  { name: 'accordion-trigger-font-size', component: 'accordion-trigger', defaults: ['var(--text-md)'] },
  { name: 'accordion-trigger-font-weight', component: 'accordion-trigger', defaults: ['500'] },
  { name: 'accordion-trigger-gap', component: 'accordion-trigger', defaults: ['1rem'] },
  { name: 'accordion-trigger-icon', component: 'accordion-trigger', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'accordion-trigger-icon-size', component: 'accordion-trigger', defaults: ['var(--size-icon-md)'] },
  { name: 'accordion-trigger-line-height', component: 'accordion-trigger', defaults: ['var(--text-md--line-height)'] },
  { name: 'accordion-trigger-padding-block', component: 'accordion-trigger', defaults: ['0.75rem'] },
  { name: 'accordion-trigger-radius', component: 'accordion-trigger', defaults: ['var(--radius-sm)'] },
  { name: 'accordion-trigger-text', component: 'accordion-trigger', defaults: ['var(--text-neutral)'] },
  { name: 'action-bar-bg', component: 'action-bar', defaults: ['var(--surface-overlay)'] },
  { name: 'action-bar-border', component: 'action-bar', defaults: ['var(--border-neutral)'] },
  { name: 'action-bar-border-width', component: 'action-bar', defaults: ['1px'] },
  { name: 'action-bar-gap', component: 'action-bar', defaults: ['0.5rem'] },
  { name: 'action-bar-label-font-size', component: 'action-bar-label', defaults: ['var(--text-md)'] },
  { name: 'action-bar-label-font-weight', component: 'action-bar-label', defaults: ['500'] },
  { name: 'action-bar-label-line-height', component: 'action-bar-label', defaults: ['var(--text-md--line-height)'] },
  { name: 'action-bar-padding', component: 'action-bar', defaults: ['var(--padding-surface-md)', 'var(--padding-surface-xs)'] },
  { name: 'action-bar-radius', component: 'action-bar', defaults: ['var(--radius-lg)'] },
  { name: 'action-bar-shadow', component: 'action-bar', defaults: ['var(--elevation-overlay)'] },
  { name: 'action-bar-text', component: 'action-bar', defaults: ['var(--text-neutral)'] },
  { name: 'alert-bg', component: 'alert', defaults: ['var(--bg-neutral-subtle)', 'var(--tone-subtle)'] },
  { name: 'alert-border', component: 'alert', defaults: ['var(--border-neutral)', 'var(--tone-border)'] },
  { name: 'alert-border-width', component: 'alert', defaults: ['0px'] },
  { name: 'alert-font-size', component: 'alert', defaults: ['var(--text-md)'] },
  { name: 'alert-gap', component: 'alert', defaults: ['0.5rem'] },
  { name: 'alert-icon-size', component: 'alert', defaults: ['var(--size-icon-md)'] },
  { name: 'alert-line-height', component: 'alert', defaults: ['var(--text-md--line-height)'] },
  { name: 'alert-padding', component: 'alert', defaults: ['var(--padding-surface-sm)', 'var(--padding-surface-xs)'] },
  { name: 'alert-radius', component: 'alert', defaults: ['var(--radius-md)'] },
  { name: 'alert-text', component: 'alert', defaults: ['var(--text-neutral-muted)', 'var(--tone-text)'] },
  { name: 'alert-title-font-size', component: 'alert-title', defaults: ['var(--text-md)'] },
  { name: 'alert-title-font-weight', component: 'alert-title', defaults: ['500'] },
  { name: 'alert-title-line-height', component: 'alert-title', defaults: ['var(--text-md--line-height)'] },
  { name: 'alert-title-text', component: 'alert-title', defaults: ['inherit'] },
  { name: 'audio-player-bg', component: 'audio-player', defaults: ['var(--surface)'] },
  { name: 'audio-player-border', component: 'audio-player', defaults: ['var(--border-neutral)'] },
  { name: 'audio-player-border-width', component: 'audio-player', defaults: ['1px'] },
  { name: 'audio-player-compact-wave-height', component: 'audio-player-compact-wave', defaults: ['2rem'] },
  { name: 'audio-player-gap', component: 'audio-player', defaults: ['0.375rem', '0.5rem'] },
  { name: 'audio-player-line-size', component: 'audio-player-line', defaults: ['0.375rem'] },
  { name: 'audio-player-padding', component: 'audio-player', defaults: ['0.5rem'] },
  { name: 'audio-player-play-icon-size', component: 'audio-player-play', defaults: ['var(--size-icon-md)'] },
  { name: 'audio-player-play-radius', component: 'audio-player-play', defaults: ['var(--radius-pill)'] },
  { name: 'audio-player-played-bg', component: 'audio-player-played', defaults: ['var(--text-primary)'] },
  { name: 'audio-player-radius', component: 'audio-player', defaults: ['var(--radius-xl)'] },
  { name: 'audio-player-thumb-bg', component: 'audio-player-thumb', defaults: ['var(--bg-primary)'] },
  { name: 'audio-player-thumb-size', component: 'audio-player-thumb', defaults: ['0.125rem'] },
  { name: 'audio-player-time-font-size', component: 'audio-player-time', defaults: ['var(--text-xs)'] },
  { name: 'audio-player-time-line-height', component: 'audio-player-time', defaults: ['var(--text-xs--line-height)'] },
  { name: 'audio-player-time-text', component: 'audio-player-time', defaults: ['var(--text-neutral-muted)'] },
  { name: 'audio-player-wave-bg', component: 'audio-player-wave', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'audio-player-wave-height', component: 'audio-player-wave', defaults: ['3rem'] },
  { name: 'avatar-bg', component: 'avatar', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'avatar-font-size', component: 'avatar', defaults: ['var(--text-xs)', 'var(--text-md)'] },
  { name: 'avatar-font-size-lg', component: 'avatar', defaults: ['var(--text-md)'] },
  { name: 'avatar-font-size-md', component: 'avatar', defaults: ['var(--text-xs)'] },
  { name: 'avatar-font-size-sm', component: 'avatar', defaults: ['var(--text-xs)'] },
  { name: 'avatar-font-weight', component: 'avatar', defaults: ['500'] },
  { name: 'avatar-group-border', component: 'avatar-group', defaults: ['var(--surface)'] },
  { name: 'avatar-group-border-width', component: 'avatar-group', defaults: ['2px'] },
  { name: 'avatar-group-count-bg', component: 'avatar-group-count', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'avatar-group-count-text', component: 'avatar-group-count', defaults: ['var(--text-neutral-muted)'] },
  { name: 'avatar-group-gap', component: 'avatar-group', defaults: ['-0.375rem'] },
  { name: 'avatar-line-height', component: 'avatar', defaults: ['var(--text-xs--line-height)', 'var(--text-md--line-height)'] },
  { name: 'avatar-line-height-lg', component: 'avatar', defaults: ['var(--text-md--line-height)'] },
  { name: 'avatar-line-height-md', component: 'avatar', defaults: ['var(--text-xs--line-height)'] },
  { name: 'avatar-line-height-sm', component: 'avatar', defaults: ['var(--text-xs--line-height)'] },
  { name: 'avatar-radius', component: 'avatar', defaults: ['calc(infinity * 1px)'] },
  { name: 'avatar-size', component: 'avatar', defaults: ['2.25rem', '2rem', '3rem'] },
  { name: 'avatar-size-lg', component: 'avatar', defaults: ['3rem'] },
  { name: 'avatar-size-md', component: 'avatar', defaults: ['2.25rem'] },
  { name: 'avatar-size-sm', component: 'avatar', defaults: ['2rem'] },
  { name: 'avatar-text', component: 'avatar', defaults: ['var(--text-neutral)'] },
  { name: 'badge-border-width', component: 'badge', defaults: ['1px'] },
  { name: 'badge-font-size', component: 'badge', defaults: ['var(--text-xs)'] },
  { name: 'badge-font-size-md', component: 'badge', defaults: ['var(--text-xs)'] },
  { name: 'badge-font-size-sm', component: 'badge', defaults: ['var(--text-xs)'] },
  { name: 'badge-font-weight', component: 'badge', defaults: ['500'] },
  { name: 'badge-gap', component: 'badge', defaults: ['var(--gap-control-xs)'] },
  { name: 'badge-gap-md', component: 'badge', defaults: ['var(--gap-control-xs)'] },
  { name: 'badge-gap-sm', component: 'badge', defaults: ['var(--gap-control-xs)'] },
  { name: 'badge-height', component: 'badge', defaults: ['1.25rem', '1.5rem'] },
  { name: 'badge-height-md', component: 'badge', defaults: ['1.5rem'] },
  { name: 'badge-height-sm', component: 'badge', defaults: ['1.25rem'] },
  { name: 'badge-icon-size', component: 'badge', defaults: ['var(--size-icon-xs)'] },
  { name: 'badge-icon-size-md', component: 'badge', defaults: ['var(--size-icon-xs)'] },
  { name: 'badge-icon-size-sm', component: 'badge', defaults: ['var(--size-icon-xs)'] },
  { name: 'badge-line-height', component: 'badge', defaults: ['var(--text-xs--line-height)'] },
  { name: 'badge-line-height-md', component: 'badge', defaults: ['var(--text-xs--line-height)'] },
  { name: 'badge-line-height-sm', component: 'badge', defaults: ['var(--text-xs--line-height)'] },
  { name: 'badge-outline-bg', component: 'badge-outline', defaults: ['transparent'] },
  { name: 'badge-outline-border', component: 'badge-outline', defaults: ['var(--border-control)', 'var(--tone-border)'] },
  { name: 'badge-outline-text', component: 'badge-outline', defaults: ['var(--text-neutral-muted)', 'var(--tone-text)'] },
  { name: 'badge-padding', component: 'badge', defaults: ['0.375rem', '0.5rem'] },
  { name: 'badge-padding-md', component: 'badge', defaults: ['0.5rem'] },
  { name: 'badge-padding-sm', component: 'badge', defaults: ['0.375rem'] },
  { name: 'badge-radius', component: 'badge', defaults: ['var(--radius-md)'] },
  { name: 'badge-solid-bg', component: 'badge-solid', defaults: ['var(--bg-neutral)', 'var(--tone-bg)'] },
  { name: 'badge-solid-text', component: 'badge-solid', defaults: ['var(--text-on-neutral)', 'var(--tone-on)'] },
  { name: 'badge-subtle-bg', component: 'badge-subtle', defaults: ['var(--bg-neutral-subtle)', 'var(--tone-subtle)'] },
  { name: 'badge-subtle-text', component: 'badge-subtle', defaults: ['var(--text-neutral-muted)', 'var(--tone-text)'] },
  { name: 'breadcrumb-font-size', component: 'breadcrumb', defaults: ['var(--text-md)'] },
  { name: 'breadcrumb-font-weight', component: 'breadcrumb', defaults: ['500'] },
  { name: 'breadcrumb-gap', component: 'breadcrumb', defaults: ['0.25rem'] },
  { name: 'breadcrumb-icon-size', component: 'breadcrumb', defaults: ['var(--size-icon-sm)'] },
  { name: 'breadcrumb-line-height', component: 'breadcrumb', defaults: ['var(--text-md--line-height)'] },
  { name: 'breadcrumb-page-font-weight', component: 'breadcrumb-page', defaults: ['inherit'] },
  { name: 'breadcrumb-page-text', component: 'breadcrumb-page', defaults: ['var(--text-neutral)'] },
  { name: 'breadcrumb-separator-text', component: 'breadcrumb-separator', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'breadcrumb-text', component: 'breadcrumb', defaults: ['var(--text-neutral-muted)'] },
  { name: 'breadcrumb-text-hover', component: 'breadcrumb', defaults: ['var(--text-neutral)'] },
  { name: 'button-border-width', component: 'button', defaults: ['1px'] },
  { name: 'button-font-size', component: 'button', defaults: ['var(--text-md)', 'var(--text-sm)'] },
  { name: 'button-font-size-lg', component: 'button', defaults: ['var(--text-md)'] },
  { name: 'button-font-size-md', component: 'button', defaults: ['var(--text-md)'] },
  { name: 'button-font-size-sm', component: 'button', defaults: ['var(--text-sm)'] },
  { name: 'button-font-size-xl', component: 'button', defaults: ['var(--text-md)'] },
  { name: 'button-font-weight', component: 'button', defaults: ['500'] },
  { name: 'button-gap', component: 'button', defaults: ['var(--gap-control-md)', 'var(--gap-control-sm)'] },
  { name: 'button-gap-lg', component: 'button', defaults: ['var(--gap-control-md)'] },
  { name: 'button-gap-md', component: 'button', defaults: ['var(--gap-control-md)'] },
  { name: 'button-gap-sm', component: 'button', defaults: ['var(--gap-control-sm)'] },
  { name: 'button-gap-xl', component: 'button', defaults: ['var(--gap-control-md)'] },
  { name: 'button-ghost-bg-hover', component: 'button-ghost', defaults: ['var(--bg-neutral-subtle-hover)', 'var(--tone-subtle-hover)'] },
  { name: 'button-ghost-bg-pressed', component: 'button-ghost', defaults: ['var(--bg-neutral-subtle-pressed)', 'var(--tone-subtle-pressed)'] },
  { name: 'button-ghost-text', component: 'button-ghost', defaults: ['var(--text-neutral-muted)', 'var(--text-neutral)', 'var(--tone-text)'] },
  { name: 'button-ghost-text-hover', component: 'button-ghost', defaults: ['var(--text-neutral)', 'var(--tone-text)'] },
  { name: 'button-height', component: 'button', defaults: ['var(--height-control-md)', 'var(--height-control-sm)', 'var(--height-control-lg)', 'var(--height-control-xl)'] },
  { name: 'button-height-lg', component: 'button', defaults: ['var(--height-control-lg)'] },
  { name: 'button-height-md', component: 'button', defaults: ['var(--height-control-md)'] },
  { name: 'button-height-sm', component: 'button', defaults: ['var(--height-control-sm)'] },
  { name: 'button-height-xl', component: 'button', defaults: ['var(--height-control-xl)'] },
  { name: 'button-icon-size', component: 'button', defaults: ['var(--size-icon-md)'] },
  { name: 'button-icon-size-lg', component: 'button', defaults: ['var(--size-icon-md)'] },
  { name: 'button-icon-size-md', component: 'button', defaults: ['var(--size-icon-md)'] },
  { name: 'button-icon-size-sm', component: 'button', defaults: ['var(--size-icon-md)'] },
  { name: 'button-icon-size-xl', component: 'button', defaults: ['var(--size-icon-md)'] },
  { name: 'button-line-height', component: 'button', defaults: ['var(--text-md--line-height)', 'var(--text-sm--line-height)'] },
  { name: 'button-line-height-lg', component: 'button', defaults: ['var(--text-md--line-height)'] },
  { name: 'button-line-height-md', component: 'button', defaults: ['var(--text-md--line-height)'] },
  { name: 'button-line-height-sm', component: 'button', defaults: ['var(--text-sm--line-height)'] },
  { name: 'button-line-height-xl', component: 'button', defaults: ['var(--text-md--line-height)'] },
  { name: 'button-link-text', component: 'button-link', defaults: ['var(--text-neutral)', 'var(--tone-text)'] },
  { name: 'button-outline-bg', component: 'button-outline', defaults: ['var(--surface)'] },
  { name: 'button-outline-bg-hover', component: 'button-outline', defaults: ['var(--bg-neutral-subtle-hover)', 'var(--tone-subtle-hover)'] },
  { name: 'button-outline-bg-pressed', component: 'button-outline', defaults: ['var(--bg-neutral-subtle-pressed)', 'var(--tone-subtle-pressed)'] },
  { name: 'button-outline-border', component: 'button-outline', defaults: ['var(--border-control)', 'var(--tone-border)'] },
  { name: 'button-outline-text', component: 'button-outline', defaults: ['var(--text-neutral)', 'var(--tone-text)'] },
  { name: 'button-padding', component: 'button', defaults: ['var(--padding-control-md)', 'var(--padding-control-sm)', 'var(--padding-control-lg)', 'var(--padding-control-xl)'] },
  { name: 'button-padding-lg', component: 'button', defaults: ['var(--padding-control-lg)'] },
  { name: 'button-padding-md', component: 'button', defaults: ['var(--padding-control-md)'] },
  { name: 'button-padding-sm', component: 'button', defaults: ['var(--padding-control-sm)'] },
  { name: 'button-padding-xl', component: 'button', defaults: ['var(--padding-control-xl)'] },
  { name: 'button-radius', component: 'button', defaults: ['var(--radius-md)'] },
  { name: 'button-soft-bg', component: 'button-soft', defaults: ['var(--bg-neutral-subtle)', 'var(--bg-neutral-subtle-hover)', 'var(--bg-neutral-subtle-pressed)', 'var(--tone-subtle)', 'var(--tone-subtle-hover)', 'var(--tone-subtle-pressed)'] },
  { name: 'button-soft-bg-hover', component: 'button-soft', defaults: ['var(--bg-neutral-subtle-hover)', 'var(--tone-subtle-hover)'] },
  { name: 'button-soft-bg-pressed', component: 'button-soft', defaults: ['var(--bg-neutral-subtle-pressed)', 'var(--tone-subtle-pressed)'] },
  { name: 'button-soft-text', component: 'button-soft', defaults: ['var(--text-neutral)', 'var(--tone-text)'] },
  { name: 'button-solid-bg', component: 'button-solid', defaults: ['var(--bg-neutral-subtle)', 'var(--bg-neutral-subtle-hover)', 'var(--bg-neutral-subtle-pressed)', 'var(--tone-bg)', 'var(--tone-bg-hover)', 'var(--tone-bg-pressed)', 'var(--bg-primary)', 'var(--bg-primary-hover)', 'var(--bg-primary-pressed)'] },
  { name: 'button-solid-bg-hover', component: 'button-solid', defaults: ['var(--bg-neutral-subtle-hover)', 'var(--tone-bg-hover)', 'var(--bg-primary-hover)'] },
  { name: 'button-solid-bg-pressed', component: 'button-solid', defaults: ['var(--bg-neutral-subtle-pressed)', 'var(--tone-bg-pressed)', 'var(--bg-primary-pressed)'] },
  { name: 'button-solid-text', component: 'button-solid', defaults: ['var(--text-neutral)', 'var(--tone-on)', 'var(--text-on-primary)'] },
  { name: 'calendar-caption-font-size', component: 'calendar-caption', defaults: ['var(--text-md)'] },
  { name: 'calendar-caption-font-weight', component: 'calendar-caption', defaults: ['500'] },
  { name: 'calendar-caption-line-height', component: 'calendar-caption', defaults: ['var(--text-md--line-height)'] },
  { name: 'calendar-caption-text', component: 'calendar-caption', defaults: ['var(--text-neutral)'] },
  { name: 'calendar-day-bg-hover', component: 'calendar-day', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'calendar-day-bg-pressed', component: 'calendar-day', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'calendar-day-font-size', component: 'calendar-day', defaults: ['var(--text-md)'] },
  { name: 'calendar-day-line-height', component: 'calendar-day', defaults: ['var(--text-md--line-height)'] },
  { name: 'calendar-day-outside-text', component: 'calendar-day-outside', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'calendar-day-radius', component: 'calendar-day', defaults: ['var(--radius-md)'] },
  { name: 'calendar-day-selected-bg', component: 'calendar-day-selected', defaults: ['var(--bg-primary)'] },
  { name: 'calendar-day-selected-bg-hover', component: 'calendar-day-selected', defaults: ['var(--bg-primary-hover)'] },
  { name: 'calendar-day-selected-text', component: 'calendar-day-selected', defaults: ['var(--text-on-primary)'] },
  { name: 'calendar-day-size', component: 'calendar-day', defaults: ['2rem', '1.75rem', '2.25rem'] },
  { name: 'calendar-day-size-lg', component: 'calendar-day', defaults: ['2.25rem'] },
  { name: 'calendar-day-size-md', component: 'calendar-day', defaults: ['2rem'] },
  { name: 'calendar-day-size-sm', component: 'calendar-day', defaults: ['1.75rem'] },
  { name: 'calendar-day-text', component: 'calendar-day', defaults: ['var(--text-neutral)'] },
  { name: 'calendar-day-today-text', component: 'calendar-day-today', defaults: ['var(--text-primary)'] },
  { name: 'calendar-gap', component: 'calendar', defaults: ['1rem'] },
  { name: 'calendar-nav-bg-hover', component: 'calendar-nav', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'calendar-nav-bg-pressed', component: 'calendar-nav', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'calendar-nav-icon-size', component: 'calendar-nav', defaults: ['var(--size-icon-md)'] },
  { name: 'calendar-nav-radius', component: 'calendar-nav', defaults: ['var(--radius-md)'] },
  { name: 'calendar-nav-text', component: 'calendar-nav', defaults: ['var(--text-neutral-muted)'] },
  { name: 'calendar-nav-text-hover', component: 'calendar-nav', defaults: ['var(--text-neutral)'] },
  { name: 'calendar-padding', component: 'calendar', defaults: ['var(--padding-surface-sm)'] },
  { name: 'calendar-range-bg', component: 'calendar-range', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'calendar-range-bg-hover', component: 'calendar-range', defaults: ['var(--bg-primary-subtle-hover)'] },
  { name: 'calendar-range-text', component: 'calendar-range', defaults: ['var(--text-neutral)'] },
  { name: 'calendar-weekday-font-size', component: 'calendar-weekday', defaults: ['var(--text-xs)'] },
  { name: 'calendar-weekday-font-weight', component: 'calendar-weekday', defaults: ['400'] },
  { name: 'calendar-weekday-line-height', component: 'calendar-weekday', defaults: ['var(--text-xs--line-height)'] },
  { name: 'calendar-weekday-text', component: 'calendar-weekday', defaults: ['var(--text-neutral-muted)'] },
  { name: 'card-bg', component: 'card', defaults: ['var(--surface)'] },
  { name: 'card-border', component: 'card', defaults: ['var(--border-neutral)'] },
  { name: 'card-border-width', component: 'card', defaults: ['0px', '0'] },
  { name: 'card-description-font-size', component: 'card-description', defaults: ['var(--text-md)'] },
  { name: 'card-description-line-height', component: 'card-description', defaults: ['var(--text-md--line-height)'] },
  { name: 'card-footer-gap', component: 'card-footer', defaults: ['0.5rem'] },
  { name: 'card-gap', component: 'card', defaults: ['1rem', '0.75rem', '1.5rem'] },
  { name: 'card-gap-lg', component: 'card', defaults: ['1.5rem'] },
  { name: 'card-gap-md', component: 'card', defaults: ['1rem'] },
  { name: 'card-gap-sm', component: 'card', defaults: ['0.75rem'] },
  { name: 'card-header-gap', component: 'card-header', defaults: ['0.375rem'] },
  { name: 'card-padding', component: 'card', defaults: ['var(--padding-surface-lg)', 'var(--padding-surface-md)', 'var(--padding-surface-xl)'] },
  { name: 'card-padding-lg', component: 'card', defaults: ['var(--padding-surface-xl)'] },
  { name: 'card-padding-md', component: 'card', defaults: ['var(--padding-surface-lg)'] },
  { name: 'card-padding-sm', component: 'card', defaults: ['var(--padding-surface-md)'] },
  { name: 'card-radius', component: 'card', defaults: ['var(--radius-lg)'] },
  { name: 'card-shadow', component: 'card', defaults: ['var(--elevation-raised)'] },
  { name: 'card-text', component: 'card', defaults: ['var(--text-neutral)'] },
  { name: 'card-title-font-size', component: 'card-title', defaults: ['var(--text-heading-3)', 'var(--text-heading-2)'] },
  { name: 'card-title-font-size-lg', component: 'card-title', defaults: ['var(--text-heading-2)'] },
  { name: 'card-title-font-size-md', component: 'card-title', defaults: ['var(--text-heading-3)'] },
  { name: 'card-title-font-weight', component: 'card-title', defaults: ['var(--text-heading-3--font-weight)', 'var(--text-heading-2--font-weight)'] },
  { name: 'card-title-font-weight-lg', component: 'card-title', defaults: ['var(--text-heading-2--font-weight)'] },
  { name: 'card-title-font-weight-md', component: 'card-title', defaults: ['var(--text-heading-3--font-weight)'] },
  { name: 'card-title-line-height', component: 'card-title', defaults: ['var(--text-heading-3--line-height)', 'var(--text-heading-2--line-height)'] },
  { name: 'card-title-line-height-lg', component: 'card-title', defaults: ['var(--text-heading-2--line-height)'] },
  { name: 'card-title-line-height-md', component: 'card-title', defaults: ['var(--text-heading-3--line-height)'] },
  { name: 'carousel-button-bg', component: 'carousel-button', defaults: ['var(--surface)'] },
  { name: 'carousel-button-bg-hover', component: 'carousel-button', defaults: ['var(--bg-neutral-subtle-hover)', 'var(--surface-muted)'] },
  { name: 'carousel-button-bg-pressed', component: 'carousel-button', defaults: ['var(--bg-neutral-subtle-pressed)', 'var(--surface-muted)'] },
  { name: 'carousel-button-border', component: 'carousel-button', defaults: ['var(--border-control)'] },
  { name: 'carousel-button-border-width', component: 'carousel-button', defaults: ['1px'] },
  { name: 'carousel-button-radius', component: 'carousel-button', defaults: ['var(--radius-pill)'] },
  { name: 'carousel-button-text', component: 'carousel-button', defaults: ['var(--text-neutral)'] },
  { name: 'carousel-gap', component: 'carousel', defaults: ['1rem'] },
  { name: 'carousel-indicator-bg', component: 'carousel-indicator', defaults: ['color-mix(in oklab, var(--surface-inverse) 30%, transparent)'] },
  { name: 'carousel-indicator-bg-hover', component: 'carousel-indicator', defaults: ['color-mix(in oklab, var(--surface-inverse) 50%, transparent)'] },
  { name: 'carousel-indicator-gap', component: 'carousel-indicator', defaults: ['0.375rem'] },
  { name: 'carousel-indicator-radius', component: 'carousel-indicator', defaults: ['var(--radius-pill)'] },
  { name: 'carousel-indicator-selected-bg', component: 'carousel-indicator-selected', defaults: ['var(--surface-inverse)'] },
  { name: 'carousel-indicator-selected-width', component: 'carousel-indicator-selected', defaults: ['1.25rem'] },
  { name: 'carousel-indicator-size', component: 'carousel-indicator', defaults: ['0.5rem'] },
  { name: 'carousel-overlay-bg', component: 'carousel-overlay', defaults: ['color-mix(in oklab, var(--surface-overlay) 80%, transparent)'] },
  { name: 'carousel-radius', component: 'carousel', defaults: ['var(--radius-lg)'] },
  { name: 'chart-axis-font-size', component: 'chart-axis', defaults: ['var(--text-xs)'] },
  { name: 'chart-axis-line-height', component: 'chart-axis', defaults: ['var(--text-xs--line-height)'] },
  { name: 'chart-axis-text', component: 'chart-axis', defaults: ['var(--text-neutral-muted)'] },
  { name: 'chart-axis-y-width', component: 'chart-axis-y', defaults: ['min(9rem, 40%)', '2.25rem', 'min(9rem, 40cqw)'] },
  { name: 'chart-band-bg', component: 'chart-band', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'chart-band-radius', component: 'chart-band', defaults: ['var(--radius-sm)'] },
  { name: 'chart-bar-fill-bg', component: 'chart-bar-fill', defaults: ['var(--bg-primary)'] },
  { name: 'chart-bar-font-size', component: 'chart-bar', defaults: ['var(--text-md)'] },
  { name: 'chart-bar-gap', component: 'chart-bar', defaults: ['0.375rem'] },
  { name: 'chart-bar-line-height', component: 'chart-bar', defaults: ['var(--text-md--line-height)'] },
  { name: 'chart-bar-mark-bg', component: 'chart-bar-mark', defaults: ['var(--bg-neutral)'] },
  { name: 'chart-bar-note-text', component: 'chart-bar-note', defaults: ['var(--text-neutral-muted)'] },
  { name: 'chart-bar-text', component: 'chart-bar', defaults: ['var(--text-neutral)'] },
  { name: 'chart-bar-track-bg', component: 'chart-bar-track', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'chart-bar-track-radius', component: 'chart-bar-track', defaults: ['var(--radius-pill)'] },
  { name: 'chart-bar-track-size', component: 'chart-bar-track', defaults: ['0.5rem'] },
  { name: 'chart-bar-value-font-weight', component: 'chart-bar-value', defaults: ['500'] },
  { name: 'chart-bar-value-text', component: 'chart-bar-value', defaults: ['var(--text-neutral)'] },
  { name: 'chart-bars-gap', component: 'chart-bars', defaults: ['0.75rem'] },
  { name: 'chart-column-gap', component: 'chart-column', defaults: ['1px'] },
  { name: 'chart-column-radius', component: 'chart-column', defaults: ['var(--radius-sm)'] },
  { name: 'chart-column-width', component: 'chart-column', defaults: ['2.5rem'] },
  { name: 'chart-crosshair-bg', component: 'chart-crosshair', defaults: ['var(--border-control)'] },
  { name: 'chart-crosshair-size', component: 'chart-crosshair', defaults: ['1px'] },
  { name: 'chart-description-font-size', component: 'chart-description', defaults: ['var(--text-md)'] },
  { name: 'chart-description-line-height', component: 'chart-description', defaults: ['var(--text-md--line-height)'] },
  { name: 'chart-description-text', component: 'chart-description', defaults: ['var(--text-neutral-muted)'] },
  { name: 'chart-dot-size', component: 'chart-dot', defaults: ['0.375rem'] },
  { name: 'chart-gap', component: 'chart', defaults: ['0.75rem'] },
  { name: 'chart-grid-border', component: 'chart-grid', defaults: ['var(--border-neutral)'] },
  { name: 'chart-grid-border-width', component: 'chart-grid', defaults: ['1px'] },
  { name: 'chart-height', component: 'chart', defaults: ['14rem'] },
  { name: 'chart-legend-font-size', component: 'chart-legend', defaults: ['var(--text-sm)'] },
  { name: 'chart-legend-gap', component: 'chart-legend', defaults: ['1rem'] },
  { name: 'chart-legend-line-height', component: 'chart-legend', defaults: ['var(--text-sm--line-height)'] },
  { name: 'chart-legend-text', component: 'chart-legend', defaults: ['var(--text-neutral-muted)'] },
  { name: 'chart-line-width', component: 'chart-line', defaults: ['2px'] },
  { name: 'chart-point-bg', component: 'chart-point', defaults: ['var(--surface)'] },
  { name: 'chart-point-border-width', component: 'chart-point', defaults: ['2px'] },
  { name: 'chart-point-size', component: 'chart-point', defaults: ['0.625rem'] },
  { name: 'chart-swatch-radius', component: 'chart-swatch', defaults: ['var(--radius-sm)'] },
  { name: 'chart-swatch-size', component: 'chart-swatch', defaults: ['0.625rem'] },
  { name: 'chart-title-font-size', component: 'chart-title', defaults: ['var(--text-heading-3)'] },
  { name: 'chart-title-font-weight', component: 'chart-title', defaults: ['var(--text-heading-3--font-weight)'] },
  { name: 'chart-title-line-height', component: 'chart-title', defaults: ['var(--text-heading-3--line-height)'] },
  { name: 'chart-title-text', component: 'chart-title', defaults: ['var(--text-neutral)'] },
  { name: 'chart-tooltip-font-size', component: 'chart-tooltip', defaults: ['var(--text-sm)'] },
  { name: 'chart-tooltip-gap', component: 'chart-tooltip', defaults: ['0.375rem'] },
  { name: 'chart-tooltip-label-text', component: 'chart-tooltip-label', defaults: ['var(--text-neutral-muted)'] },
  { name: 'chart-tooltip-line-height', component: 'chart-tooltip', defaults: ['var(--text-sm--line-height)'] },
  { name: 'chart-tooltip-padding', component: 'chart-tooltip', defaults: ['0.625rem'] },
  { name: 'chart-tooltip-padding-block', component: 'chart-tooltip', defaults: ['0.5rem'] },
  { name: 'chart-tooltip-title-font-weight', component: 'chart-tooltip-title', defaults: ['500'] },
  { name: 'chart-tooltip-title-text', component: 'chart-tooltip-title', defaults: ['var(--text-neutral)'] },
  { name: 'chart-tooltip-value-font-weight', component: 'chart-tooltip-value', defaults: ['500'] },
  { name: 'chart-tooltip-value-text', component: 'chart-tooltip-value', defaults: ['var(--text-neutral)'] },
  { name: 'chart-tooltip-width', component: 'chart-tooltip', defaults: ['16rem'] },
  { name: 'checkbox-bg', component: 'checkbox', defaults: ['var(--surface)'] },
  { name: 'checkbox-border', component: 'checkbox', defaults: ['var(--border-control)'] },
  { name: 'checkbox-border-hover', component: 'checkbox', defaults: ['var(--border-control-hover)'] },
  { name: 'checkbox-border-width', component: 'checkbox', defaults: ['1px'] },
  { name: 'checkbox-group-gap', component: 'checkbox-group', defaults: ['0.5rem'] },
  { name: 'checkbox-icon-size', component: 'checkbox', defaults: ['var(--size-icon-sm)'] },
  { name: 'checkbox-radius', component: 'checkbox', defaults: ['var(--radius-sm)'] },
  { name: 'checkbox-selected-bg', component: 'checkbox-selected', defaults: ['var(--bg-primary)'] },
  { name: 'checkbox-selected-border', component: 'checkbox-selected', defaults: ['var(--border-primary)'] },
  { name: 'checkbox-selected-text', component: 'checkbox-selected', defaults: ['var(--text-on-primary)'] },
  { name: 'checkbox-size', component: 'checkbox', defaults: ['1rem'] },
  { name: 'chip-border-width', component: 'chip', defaults: ['1px'] },
  { name: 'chip-count-text', component: 'chip-count', defaults: ['var(--text-neutral-muted)', 'color-mix(in oklab, currentcolor 75%, transparent)'] },
  { name: 'chip-font-size', component: 'chip', defaults: ['var(--text-sm)', 'var(--text-xs)'] },
  { name: 'chip-font-size-md', component: 'chip', defaults: ['var(--text-sm)'] },
  { name: 'chip-font-size-sm', component: 'chip', defaults: ['var(--text-xs)'] },
  { name: 'chip-font-weight', component: 'chip', defaults: ['500'] },
  { name: 'chip-gap', component: 'chip', defaults: ['var(--gap-control-sm)', 'var(--gap-control-xs)'] },
  { name: 'chip-gap-md', component: 'chip', defaults: ['var(--gap-control-sm)'] },
  { name: 'chip-gap-sm', component: 'chip', defaults: ['var(--gap-control-xs)'] },
  { name: 'chip-group-gap', component: 'chip-group', defaults: ['0.5rem'] },
  { name: 'chip-height', component: 'chip', defaults: ['var(--height-control-sm)', '1.75rem'] },
  { name: 'chip-height-md', component: 'chip', defaults: ['var(--height-control-sm)'] },
  { name: 'chip-height-sm', component: 'chip', defaults: ['1.75rem'] },
  { name: 'chip-icon-size', component: 'chip', defaults: ['var(--size-icon-md)', 'var(--size-icon-sm)'] },
  { name: 'chip-icon-size-md', component: 'chip', defaults: ['var(--size-icon-md)'] },
  { name: 'chip-icon-size-sm', component: 'chip', defaults: ['var(--size-icon-sm)'] },
  { name: 'chip-line-height', component: 'chip', defaults: ['var(--text-sm--line-height)', 'var(--text-xs--line-height)'] },
  { name: 'chip-line-height-md', component: 'chip', defaults: ['var(--text-sm--line-height)'] },
  { name: 'chip-line-height-sm', component: 'chip', defaults: ['var(--text-xs--line-height)'] },
  { name: 'chip-outline-bg', component: 'chip-outline', defaults: ['var(--surface)'] },
  { name: 'chip-outline-bg-hover', component: 'chip-outline', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'chip-outline-border', component: 'chip-outline', defaults: ['var(--border-neutral)'] },
  { name: 'chip-outline-text', component: 'chip-outline', defaults: ['var(--text-neutral)'] },
  { name: 'chip-padding', component: 'chip', defaults: ['0.75rem', '0.625rem'] },
  { name: 'chip-padding-md', component: 'chip', defaults: ['0.75rem'] },
  { name: 'chip-padding-sm', component: 'chip', defaults: ['0.625rem'] },
  { name: 'chip-radius', component: 'chip', defaults: ['var(--radius-pill)'] },
  { name: 'chip-selected-bg', component: 'chip-selected', defaults: ['var(--surface-inverse)', 'var(--bg-primary)', 'var(--bg-brand-action)'] },
  { name: 'chip-selected-bg-hover', component: 'chip-selected', defaults: ['var(--surface-inverse)', 'var(--bg-primary-hover)', 'var(--bg-brand-action-hover)'] },
  { name: 'chip-selected-border', component: 'chip-selected', defaults: ['transparent'] },
  { name: 'chip-selected-text', component: 'chip-selected', defaults: ['var(--text-inverse)', 'var(--text-on-primary)', 'var(--text-on-brand-action)'] },
  { name: 'chip-subtle-bg', component: 'chip-subtle', defaults: ['color-mix(in oklab, currentcolor 8%, transparent)'] },
  { name: 'chip-subtle-bg-hover', component: 'chip-subtle', defaults: ['color-mix(in oklab, currentcolor 14%, transparent)'] },
  { name: 'chip-subtle-border', component: 'chip-subtle', defaults: ['transparent'] },
  { name: 'chip-subtle-text', component: 'chip-subtle', defaults: ['inherit'] },
  { name: 'choice-card-bg', component: 'choice-card', defaults: ['var(--surface)'] },
  { name: 'choice-card-bg-hover', component: 'choice-card', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'choice-card-border', component: 'choice-card', defaults: ['var(--border-neutral)'] },
  { name: 'choice-card-border-width', component: 'choice-card', defaults: ['1px'] },
  { name: 'choice-card-description-font-size', component: 'choice-card-description', defaults: ['var(--text-xs)'] },
  { name: 'choice-card-description-line-height', component: 'choice-card-description', defaults: ['var(--text-xs--line-height)'] },
  { name: 'choice-card-description-text', component: 'choice-card-description', defaults: ['var(--text-neutral-muted)'] },
  { name: 'choice-card-gap', component: 'choice-card', defaults: ['0.75rem'] },
  { name: 'choice-card-padding', component: 'choice-card', defaults: ['var(--padding-surface-sm)'] },
  { name: 'choice-card-radius', component: 'choice-card', defaults: ['var(--radius-lg)'] },
  { name: 'choice-card-selected-bg', component: 'choice-card-selected', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'choice-card-selected-border', component: 'choice-card-selected', defaults: ['var(--border-primary)'] },
  { name: 'choice-card-title-font-size', component: 'choice-card-title', defaults: ['var(--text-md)'] },
  { name: 'choice-card-title-font-weight', component: 'choice-card-title', defaults: ['500'] },
  { name: 'choice-card-title-icon-size', component: 'choice-card-title', defaults: ['var(--size-icon-sm)'] },
  { name: 'choice-card-title-line-height', component: 'choice-card-title', defaults: ['var(--text-md--line-height)'] },
  { name: 'choice-card-title-text', component: 'choice-card-title', defaults: ['var(--text-neutral)'] },
  { name: 'code-block-bg', component: 'code-block', defaults: ['var(--surface-muted)', 'var(--tone-subtle)'] },
  { name: 'code-block-border', component: 'code-block', defaults: ['var(--border-neutral)', 'var(--tone-border)'] },
  { name: 'code-block-border-width', component: 'code-block', defaults: ['1px'] },
  { name: 'code-block-font-size', component: 'code-block', defaults: ['var(--text-xs)'] },
  { name: 'code-block-footer-font-size', component: 'code-block-footer', defaults: ['var(--text-sm)'] },
  { name: 'code-block-footer-line-height', component: 'code-block-footer', defaults: ['var(--text-sm--line-height)'] },
  { name: 'code-block-footer-text', component: 'code-block-footer', defaults: ['var(--text-neutral-muted)'] },
  { name: 'code-block-header-height', component: 'code-block-header', defaults: ['2.5rem'] },
  { name: 'code-block-line-height', component: 'code-block', defaults: ['var(--text-xs--line-height)', '1.625'] },
  { name: 'code-block-padding', component: 'code-block', defaults: ['0.75rem'] },
  { name: 'code-block-radius', component: 'code-block', defaults: ['var(--radius-md)'] },
  { name: 'code-block-text', component: 'code-block', defaults: ['var(--text-neutral)', 'var(--tone-text)'] },
  { name: 'code-block-title-font-size', component: 'code-block-title', defaults: ['var(--text-sm)'] },
  { name: 'code-block-title-line-height', component: 'code-block-title', defaults: ['var(--text-sm--line-height)'] },
  { name: 'code-block-title-text', component: 'code-block-title', defaults: ['var(--text-neutral-muted)'] },
  { name: 'collapsible-trigger-font-size', component: 'collapsible-trigger', defaults: ['var(--text-md)'] },
  { name: 'collapsible-trigger-font-weight', component: 'collapsible-trigger', defaults: ['500'] },
  { name: 'collapsible-trigger-gap', component: 'collapsible-trigger', defaults: ['var(--gap-control-md)'] },
  { name: 'collapsible-trigger-line-height', component: 'collapsible-trigger', defaults: ['var(--text-md--line-height)'] },
  { name: 'collapsible-trigger-radius', component: 'collapsible-trigger', defaults: ['var(--radius-sm)'] },
  { name: 'color-picker-area-height', component: 'color-picker-area', defaults: ['10rem'] },
  { name: 'color-picker-area-radius', component: 'color-picker-area', defaults: ['var(--radius-md)'] },
  { name: 'color-picker-gap', component: 'color-picker', defaults: ['0.75rem'] },
  { name: 'color-picker-preset-border', component: 'color-picker-preset', defaults: ['var(--border-control)'] },
  { name: 'color-picker-preset-border-width', component: 'color-picker-preset', defaults: ['1px'] },
  { name: 'color-picker-preset-gap', component: 'color-picker-preset', defaults: ['0.5rem'] },
  { name: 'color-picker-preset-radius', component: 'color-picker-preset', defaults: ['var(--radius-md)'] },
  { name: 'color-picker-preset-selected-border', component: 'color-picker-preset-selected', defaults: ['var(--border-primary)'] },
  { name: 'color-picker-preset-size', component: 'color-picker-preset', defaults: ['1.75rem'] },
  { name: 'color-picker-slider-radius', component: 'color-picker-slider', defaults: ['var(--radius-pill)'] },
  { name: 'color-picker-slider-size', component: 'color-picker-slider', defaults: ['0.75rem'] },
  { name: 'color-picker-swatch-border', component: 'color-picker-swatch', defaults: ['var(--border-control)'] },
  { name: 'color-picker-swatch-border-width', component: 'color-picker-swatch', defaults: ['1px'] },
  { name: 'color-picker-swatch-radius', component: 'color-picker-swatch', defaults: ['var(--radius-md)'] },
  { name: 'color-picker-swatch-size', component: 'color-picker-swatch', defaults: ['var(--size-control-md)'] },
  { name: 'color-picker-thumb-border', component: 'color-picker-thumb', defaults: ['var(--on-media)'] },
  { name: 'color-picker-thumb-border-width', component: 'color-picker-thumb', defaults: ['2px'] },
  { name: 'color-picker-thumb-shadow', component: 'color-picker-thumb', defaults: ['var(--elevation-raised)'] },
  { name: 'color-picker-thumb-size', component: 'color-picker-thumb', defaults: ['1rem'] },
  { name: 'combobox-chip-bg', component: 'combobox-chip', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'combobox-chip-font-size', component: 'combobox-chip', defaults: ['var(--text-xs)'] },
  { name: 'combobox-chip-font-weight', component: 'combobox-chip', defaults: ['500'] },
  { name: 'combobox-chip-line-height', component: 'combobox-chip', defaults: ['var(--text-xs--line-height)'] },
  { name: 'combobox-chip-padding', component: 'combobox-chip', defaults: ['0.5rem'] },
  { name: 'combobox-chip-radius', component: 'combobox-chip', defaults: ['var(--radius-sm)'] },
  { name: 'combobox-chip-text', component: 'combobox-chip', defaults: ['var(--text-neutral)'] },
  { name: 'command-height', component: 'command', defaults: ['25rem'] },
  { name: 'command-input-height', component: 'command-input', defaults: ['var(--height-tap)'] },
  { name: 'command-trigger-bg', component: 'command-trigger', defaults: ['var(--surface)'] },
  { name: 'command-trigger-border', component: 'command-trigger', defaults: ['var(--border-control)'] },
  { name: 'command-trigger-border-hover', component: 'command-trigger', defaults: ['var(--border-control-hover)'] },
  { name: 'command-trigger-border-width', component: 'command-trigger', defaults: ['1px'] },
  { name: 'command-trigger-font-size', component: 'command-trigger', defaults: ['var(--text-md)'] },
  { name: 'command-trigger-gap', component: 'command-trigger', defaults: ['var(--gap-control-md)'] },
  { name: 'command-trigger-height', component: 'command-trigger', defaults: ['var(--height-control-md)'] },
  { name: 'command-trigger-icon-size', component: 'command-trigger', defaults: ['var(--size-icon-md)'] },
  { name: 'command-trigger-line-height', component: 'command-trigger', defaults: ['var(--text-md--line-height)'] },
  { name: 'command-trigger-padding', component: 'command-trigger', defaults: ['0.5rem', '0.375rem'] },
  { name: 'command-trigger-radius', component: 'command-trigger', defaults: ['var(--radius-md)'] },
  { name: 'command-trigger-shadow', component: 'command-trigger', defaults: ['var(--elevation-raised)'] },
  { name: 'command-trigger-text', component: 'command-trigger', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'command-trigger-text-hover', component: 'command-trigger', defaults: ['var(--text-neutral-muted)'] },
  { name: 'command-trigger-width', component: 'command-trigger', defaults: ['var(--width-search)'] },
  { name: 'command-width', component: 'command', defaults: ['40rem'] },
  { name: 'contents-gap', component: 'contents', defaults: ['0.5rem'] },
  { name: 'contents-link-border', component: 'contents-link', defaults: ['var(--border-neutral)'] },
  { name: 'contents-link-border-width', component: 'contents-link', defaults: ['2px'] },
  { name: 'contents-link-font-size', component: 'contents-link', defaults: ['var(--text-sm)'] },
  { name: 'contents-link-line-height', component: 'contents-link', defaults: ['var(--text-sm--line-height)'] },
  { name: 'contents-link-padding', component: 'contents-link', defaults: ['0.75rem'] },
  { name: 'contents-link-padding-block', component: 'contents-link', defaults: ['0.125rem'] },
  { name: 'contents-link-selected-border', component: 'contents-link-selected', defaults: ['var(--border-primary)'] },
  { name: 'contents-link-selected-text', component: 'contents-link-selected', defaults: ['var(--text-primary)'] },
  { name: 'contents-link-text', component: 'contents-link', defaults: ['var(--text-neutral-muted)'] },
  { name: 'contents-link-text-hover', component: 'contents-link', defaults: ['var(--text-neutral)'] },
  { name: 'contents-title-font-size', component: 'contents-title', defaults: ['var(--text-xs)'] },
  { name: 'contents-title-font-weight', component: 'contents-title', defaults: ['500'] },
  { name: 'contents-title-line-height', component: 'contents-title', defaults: ['var(--text-xs--line-height)'] },
  { name: 'contents-title-text', component: 'contents-title', defaults: ['var(--text-neutral-muted)'] },
  { name: 'data-list-font-size', component: 'data-list', defaults: ['var(--text-sm)', 'var(--text-xs)', 'var(--text-md)'] },
  { name: 'data-list-font-size-lg', component: 'data-list', defaults: ['var(--text-md)'] },
  { name: 'data-list-font-size-md', component: 'data-list', defaults: ['var(--text-sm)'] },
  { name: 'data-list-font-size-sm', component: 'data-list', defaults: ['var(--text-xs)'] },
  { name: 'data-list-gap', component: 'data-list', defaults: ['0.75rem', '0.5rem', '1rem', '0.375rem', '0.625rem'] },
  { name: 'data-list-gap-lg', component: 'data-list', defaults: ['1rem', '0.625rem'] },
  { name: 'data-list-gap-md', component: 'data-list', defaults: ['0.75rem', '0.5rem'] },
  { name: 'data-list-gap-sm', component: 'data-list', defaults: ['0.5rem', '0.375rem'] },
  { name: 'data-list-item-gap', component: 'data-list-item', defaults: ['0.25rem', '0.125rem', '1rem', '0.75rem', '1.5rem'] },
  { name: 'data-list-item-gap-lg', component: 'data-list-item', defaults: ['0.25rem', '1.5rem'] },
  { name: 'data-list-item-gap-md', component: 'data-list-item', defaults: ['0.25rem', '1rem'] },
  { name: 'data-list-item-gap-sm', component: 'data-list-item', defaults: ['0.125rem', '0.75rem'] },
  { name: 'data-list-item-label-font-weight', component: 'data-list-item-label', defaults: ['inherit'] },
  { name: 'data-list-item-label-text', component: 'data-list-item-label', defaults: ['var(--text-neutral-muted)'] },
  { name: 'data-list-item-value-font-weight', component: 'data-list-item-value', defaults: ['inherit'] },
  { name: 'data-list-item-value-text', component: 'data-list-item-value', defaults: ['var(--text-neutral)'] },
  { name: 'data-list-line-height', component: 'data-list', defaults: ['var(--text-sm--line-height)', 'var(--text-xs--line-height)', 'var(--text-md--line-height)'] },
  { name: 'data-list-line-height-lg', component: 'data-list', defaults: ['var(--text-md--line-height)'] },
  { name: 'data-list-line-height-md', component: 'data-list', defaults: ['var(--text-sm--line-height)'] },
  { name: 'data-list-line-height-sm', component: 'data-list', defaults: ['var(--text-xs--line-height)'] },
  { name: 'date-input-segment-height', component: 'date-input-segment', defaults: ['1.5rem'] },
  { name: 'date-input-segment-radius', component: 'date-input-segment', defaults: ['var(--radius-sm)'] },
  { name: 'date-input-segment-selected-bg', component: 'date-input-segment-selected', defaults: ['var(--bg-primary)'] },
  { name: 'date-input-segment-selected-text', component: 'date-input-segment-selected', defaults: ['var(--text-on-primary)'] },
  { name: 'date-input-separator-text', component: 'date-input-separator', defaults: ['var(--text-neutral-muted)'] },
  { name: 'date-picker-draft-font-size', component: 'date-picker-draft', defaults: ['var(--text-sm)'] },
  { name: 'date-picker-draft-line-height', component: 'date-picker-draft', defaults: ['var(--text-sm--line-height)'] },
  { name: 'date-picker-draft-text', component: 'date-picker-draft', defaults: ['var(--text-neutral-muted)'] },
  { name: 'date-picker-footer-gap', component: 'date-picker-footer', defaults: ['0.5rem'] },
  { name: 'date-picker-footer-padding', component: 'date-picker-footer', defaults: ['0.75rem'] },
  { name: 'date-picker-footer-padding-block', component: 'date-picker-footer', defaults: ['0.5rem'] },
  { name: 'diagram-edge-border', component: 'diagram-edge', defaults: ['var(--text-neutral-subtle)', 'var(--tone-text)'] },
  { name: 'diagram-edge-strong-width', component: 'diagram-edge-strong', defaults: ['2.5'] },
  { name: 'diagram-edge-width', component: 'diagram-edge', defaults: ['1.5'] },
  { name: 'diagram-grid-border', component: 'diagram-grid', defaults: ['var(--border-neutral)'] },
  { name: 'diagram-grid-gap', component: 'diagram-grid', defaults: ['20px', '24px'] },
  { name: 'diagram-lasso-bg', component: 'diagram-lasso', defaults: ['color-mix(in oklab, var(--bg-primary-subtle) 50%, transparent)'] },
  { name: 'diagram-lasso-border', component: 'diagram-lasso', defaults: ['var(--border-primary)'] },
  { name: 'diagram-minimap-bg', component: 'diagram-minimap', defaults: ['var(--surface)'] },
  { name: 'diagram-minimap-border', component: 'diagram-minimap', defaults: ['var(--border-neutral)'] },
  { name: 'diagram-minimap-border-width', component: 'diagram-minimap', defaults: ['1px'] },
  { name: 'diagram-minimap-height', component: 'diagram-minimap', defaults: ['8rem'] },
  { name: 'diagram-minimap-node-bg', component: 'diagram-minimap-node', defaults: ['var(--bg-neutral)'] },
  { name: 'diagram-minimap-node-selected-bg', component: 'diagram-minimap-node-selected', defaults: ['var(--bg-primary)'] },
  { name: 'diagram-minimap-radius', component: 'diagram-minimap', defaults: ['var(--radius-lg)'] },
  { name: 'diagram-minimap-shadow', component: 'diagram-minimap', defaults: ['var(--elevation-raised)'] },
  { name: 'diagram-minimap-view-bg', component: 'diagram-minimap-view', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'diagram-minimap-view-border', component: 'diagram-minimap-view', defaults: ['var(--border-primary)'] },
  { name: 'diagram-minimap-width', component: 'diagram-minimap', defaults: ['12rem'] },
  { name: 'diagram-node-radius', component: 'diagram-node', defaults: ['var(--radius-lg)'] },
  { name: 'diagram-port-bg', component: 'diagram-port', defaults: ['var(--surface)'] },
  { name: 'diagram-port-border', component: 'diagram-port', defaults: ['var(--border-neutral)'] },
  { name: 'diagram-port-border-width', component: 'diagram-port', defaults: ['1px'] },
  { name: 'diagram-port-selected-bg', component: 'diagram-port-selected', defaults: ['var(--bg-primary)'] },
  { name: 'diagram-port-selected-border', component: 'diagram-port-selected', defaults: ['var(--border-primary)'] },
  { name: 'diagram-port-size', component: 'diagram-port', defaults: ['0.625rem'] },
  { name: 'diagram-wire-border', component: 'diagram-wire', defaults: ['var(--border-primary)'] },
  { name: 'dialog-bg', component: 'dialog', defaults: ['var(--surface-overlay)'] },
  { name: 'dialog-border', component: 'dialog', defaults: ['var(--border-neutral)'] },
  { name: 'dialog-border-width', component: 'dialog', defaults: ['1px'] },
  { name: 'dialog-description-font-size', component: 'dialog-description', defaults: ['var(--text-md)'] },
  { name: 'dialog-description-line-height', component: 'dialog-description', defaults: ['var(--text-md--line-height)'] },
  { name: 'dialog-description-text', component: 'dialog-description', defaults: ['var(--text-neutral-muted)'] },
  { name: 'dialog-gap', component: 'dialog', defaults: ['1.5rem', '1.25rem'] },
  { name: 'dialog-padding', component: 'dialog', defaults: ['var(--padding-surface-xl)'] },
  { name: 'dialog-radius', component: 'dialog', defaults: ['var(--radius-xl)'] },
  { name: 'dialog-shadow', component: 'dialog', defaults: ['var(--elevation-overlay)'] },
  { name: 'dialog-text', component: 'dialog', defaults: ['var(--text-neutral)'] },
  { name: 'dialog-title-font-size', component: 'dialog-title', defaults: ['var(--text-heading-3)'] },
  { name: 'dialog-title-font-weight', component: 'dialog-title', defaults: ['var(--text-heading-3--font-weight)'] },
  { name: 'dialog-title-line-height', component: 'dialog-title', defaults: ['var(--text-heading-3--line-height)'] },
  { name: 'dialog-title-text', component: 'dialog-title', defaults: ['var(--text-neutral)'] },
  { name: 'dialog-width', component: 'dialog', defaults: ['32rem', '24rem', '42rem', '56rem', '72rem'] },
  { name: 'dialog-width-2xl', component: 'dialog', defaults: ['72rem'] },
  { name: 'dialog-width-lg', component: 'dialog', defaults: ['42rem'] },
  { name: 'dialog-width-md', component: 'dialog', defaults: ['32rem'] },
  { name: 'dialog-width-sm', component: 'dialog', defaults: ['24rem'] },
  { name: 'dialog-width-xl', component: 'dialog', defaults: ['56rem'] },
  { name: 'drawer-bg', component: 'drawer', defaults: ['var(--surface-overlay)'] },
  { name: 'drawer-description-font-size', component: 'drawer-description', defaults: ['var(--text-md)'] },
  { name: 'drawer-description-line-height', component: 'drawer-description', defaults: ['var(--text-md--line-height)'] },
  { name: 'drawer-description-text', component: 'drawer-description', defaults: ['var(--text-neutral-muted)'] },
  { name: 'drawer-gap', component: 'drawer', defaults: ['1rem'] },
  { name: 'drawer-padding', component: 'drawer', defaults: ['var(--padding-surface-md)'] },
  { name: 'drawer-radius', component: 'drawer', defaults: ['var(--radius-xl)'] },
  { name: 'drawer-shadow', component: 'drawer', defaults: ['var(--elevation-sheet)'] },
  { name: 'drawer-text', component: 'drawer', defaults: ['var(--text-neutral)'] },
  { name: 'drawer-title-font-size', component: 'drawer-title', defaults: ['var(--text-heading-3)'] },
  { name: 'drawer-title-font-weight', component: 'drawer-title', defaults: ['var(--text-heading-3--font-weight)'] },
  { name: 'drawer-title-line-height', component: 'drawer-title', defaults: ['var(--text-heading-3--line-height)'] },
  { name: 'drawer-title-text', component: 'drawer-title', defaults: ['var(--text-neutral)'] },
  { name: 'drawer-width', component: 'drawer', defaults: ['26.25rem'] },
  { name: 'empty-bg', component: 'empty', defaults: ['var(--surface-muted)'] },
  { name: 'empty-border', component: 'empty', defaults: ['var(--border-neutral)'] },
  { name: 'empty-border-width', component: 'empty', defaults: ['1px'] },
  { name: 'empty-code-font-size', component: 'empty-code', defaults: ['var(--text-sm)'] },
  { name: 'empty-code-line-height', component: 'empty-code', defaults: ['var(--text-sm--line-height)'] },
  { name: 'empty-code-text', component: 'empty-code', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'empty-description-font-size', component: 'empty-description', defaults: ['var(--text-md)'] },
  { name: 'empty-description-line-height', component: 'empty-description', defaults: ['var(--text-md--line-height)'] },
  { name: 'empty-description-text', component: 'empty-description', defaults: ['var(--text-neutral-muted)'] },
  { name: 'empty-gap', component: 'empty', defaults: ['0.75rem'] },
  { name: 'empty-padding', component: 'empty', defaults: ['var(--padding-surface-xl)', 'calc(2.5rem * var(--density))', 'var(--padding-surface-md)', 'calc(2rem * var(--density))', 'calc(4rem * var(--density))', 'var(--padding-surface-sm)'] },
  { name: 'empty-radius', component: 'empty', defaults: ['var(--radius-lg)'] },
  { name: 'empty-title-font-size', component: 'empty-title', defaults: ['var(--text-lg)', 'var(--text-md)', 'var(--text-heading-2)'] },
  { name: 'empty-title-font-weight', component: 'empty-title', defaults: ['600', '500'] },
  { name: 'empty-title-line-height', component: 'empty-title', defaults: ['var(--text-lg--line-height)', 'var(--text-md--line-height)', 'var(--text-heading-2--line-height)'] },
  { name: 'empty-title-text', component: 'empty-title', defaults: ['var(--text-neutral)'] },
  { name: 'field-content-gap', component: 'field-content', defaults: ['0.25rem'] },
  { name: 'field-description-font-size', component: 'field-description', defaults: ['var(--text-sm)'] },
  { name: 'field-description-line-height', component: 'field-description', defaults: ['var(--text-sm--line-height)'] },
  { name: 'field-description-text', component: 'field-description', defaults: ['var(--text-neutral-muted)'] },
  { name: 'field-error-font-size', component: 'field-error', defaults: ['var(--text-sm)'] },
  { name: 'field-error-line-height', component: 'field-error', defaults: ['var(--text-sm--line-height)'] },
  { name: 'field-error-text', component: 'field-error', defaults: ['var(--text-danger)'] },
  { name: 'field-gap', component: 'field', defaults: ['0.5rem'] },
  { name: 'field-group-gap', component: 'field-group', defaults: ['1rem'] },
  { name: 'field-label-font-size', component: 'field-label', defaults: ['var(--text-sm)'] },
  { name: 'field-label-font-weight', component: 'field-label', defaults: ['500'] },
  { name: 'field-label-line-height', component: 'field-label', defaults: ['var(--text-sm--line-height)'] },
  { name: 'field-label-text', component: 'field-label', defaults: ['var(--text-neutral)'] },
  { name: 'fieldset-gap', component: 'fieldset', defaults: ['1rem'] },
  { name: 'fieldset-legend-font-size', component: 'fieldset-legend', defaults: ['var(--text-heading-3)'] },
  { name: 'fieldset-legend-font-weight', component: 'fieldset-legend', defaults: ['var(--text-heading-3--font-weight)'] },
  { name: 'fieldset-legend-line-height', component: 'fieldset-legend', defaults: ['var(--text-heading-3--line-height)'] },
  { name: 'fieldset-legend-text', component: 'fieldset-legend', defaults: ['var(--text-neutral)'] },
  { name: 'file-dropzone-action-font-weight', component: 'file-dropzone-action', defaults: ['500'] },
  { name: 'file-dropzone-action-text', component: 'file-dropzone-action', defaults: ['var(--text-primary)'] },
  { name: 'file-dropzone-bg', component: 'file-dropzone', defaults: ['var(--surface)'] },
  { name: 'file-dropzone-bg-hover', component: 'file-dropzone', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'file-dropzone-border', component: 'file-dropzone', defaults: ['var(--border-control)'] },
  { name: 'file-dropzone-border-hover', component: 'file-dropzone', defaults: ['var(--border-control-hover)'] },
  { name: 'file-dropzone-border-width', component: 'file-dropzone', defaults: ['1px'] },
  { name: 'file-dropzone-dragging-bg', component: 'file-dropzone-dragging', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'file-dropzone-dragging-border', component: 'file-dropzone-dragging', defaults: ['var(--border-primary)'] },
  { name: 'file-dropzone-gap', component: 'file-dropzone', defaults: ['0.5rem'] },
  { name: 'file-dropzone-hint-font-size', component: 'file-dropzone-hint', defaults: ['var(--text-sm)'] },
  { name: 'file-dropzone-hint-line-height', component: 'file-dropzone-hint', defaults: ['var(--text-sm--line-height)'] },
  { name: 'file-dropzone-hint-text', component: 'file-dropzone-hint', defaults: ['var(--text-neutral-muted)'] },
  { name: 'file-dropzone-icon', component: 'file-dropzone', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'file-dropzone-icon-size', component: 'file-dropzone', defaults: ['var(--size-icon-lg)'] },
  { name: 'file-dropzone-padding', component: 'file-dropzone', defaults: ['var(--padding-surface-md)', 'var(--padding-surface-xl)'] },
  { name: 'file-dropzone-radius', component: 'file-dropzone', defaults: ['var(--radius-lg)'] },
  { name: 'file-dropzone-title-font-size', component: 'file-dropzone-title', defaults: ['var(--text-md)'] },
  { name: 'file-dropzone-title-line-height', component: 'file-dropzone-title', defaults: ['var(--text-md--line-height)'] },
  { name: 'file-dropzone-title-text', component: 'file-dropzone-title', defaults: ['var(--text-neutral)'] },
  { name: 'flag-border', component: 'flag', defaults: ['var(--border-neutral)'] },
  { name: 'flag-border-width', component: 'flag', defaults: ['1px'] },
  { name: 'flag-height', component: 'flag', defaults: ['var(--size-icon-md)'] },
  { name: 'flag-radius', component: 'flag', defaults: ['2px'] },
  { name: 'form-gap', component: 'form', defaults: ['1rem'] },
  { name: 'hover-card-width', component: 'hover-card', defaults: ['20rem'] },
  { name: 'icon-tile-border-width', component: 'icon-tile', defaults: ['1px'] },
  { name: 'icon-tile-icon-size', component: 'icon-tile', defaults: ['1.25rem', 'var(--size-icon-sm)', 'var(--size-icon-md)', '1.5rem', '1.75rem'] },
  { name: 'icon-tile-icon-size-lg', component: 'icon-tile', defaults: ['1.5rem'] },
  { name: 'icon-tile-icon-size-md', component: 'icon-tile', defaults: ['1.25rem'] },
  { name: 'icon-tile-icon-size-sm', component: 'icon-tile', defaults: ['var(--size-icon-md)'] },
  { name: 'icon-tile-icon-size-xl', component: 'icon-tile', defaults: ['1.75rem'] },
  { name: 'icon-tile-icon-size-xs', component: 'icon-tile', defaults: ['var(--size-icon-sm)'] },
  { name: 'icon-tile-outline-bg', component: 'icon-tile-outline', defaults: ['var(--surface)'] },
  { name: 'icon-tile-outline-border', component: 'icon-tile-outline', defaults: ['var(--border-neutral)', 'var(--tone-border)'] },
  { name: 'icon-tile-outline-text', component: 'icon-tile-outline', defaults: ['var(--text-neutral-muted)', 'var(--tone-text)'] },
  { name: 'icon-tile-radius', component: 'icon-tile', defaults: ['var(--radius-md)'] },
  { name: 'icon-tile-size', component: 'icon-tile', defaults: ['2.5rem', '1.5rem', '2rem', '3rem', '3.5rem'] },
  { name: 'icon-tile-size-lg', component: 'icon-tile', defaults: ['3rem'] },
  { name: 'icon-tile-size-md', component: 'icon-tile', defaults: ['2.5rem'] },
  { name: 'icon-tile-size-sm', component: 'icon-tile', defaults: ['2rem'] },
  { name: 'icon-tile-size-xl', component: 'icon-tile', defaults: ['3.5rem'] },
  { name: 'icon-tile-size-xs', component: 'icon-tile', defaults: ['1.5rem'] },
  { name: 'icon-tile-soft-bg', component: 'icon-tile-soft', defaults: ['color-mix(in oklab, currentcolor 10%, transparent)'] },
  { name: 'icon-tile-soft-text', component: 'icon-tile-soft', defaults: ['var(--text-neutral-muted)', 'var(--tone-text)'] },
  { name: 'icon-tile-solid-bg', component: 'icon-tile-solid', defaults: ['var(--bg-neutral)', 'var(--tone-bg)'] },
  { name: 'icon-tile-solid-text', component: 'icon-tile-solid', defaults: ['var(--text-on-neutral)', 'var(--tone-on)'] },
  { name: 'image-cropper-bg', component: 'image-cropper', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'image-cropper-gap', component: 'image-cropper', defaults: ['1rem'] },
  { name: 'image-cropper-grid-border', component: 'image-cropper-grid', defaults: ['color-mix(in oklab, var(--on-media) 60%, transparent)'] },
  { name: 'image-cropper-handle-bg', component: 'image-cropper-handle', defaults: ['var(--on-media)'] },
  { name: 'image-cropper-handle-shadow', component: 'image-cropper-handle', defaults: ['var(--elevation-raised)'] },
  { name: 'image-cropper-overlay-bg', component: 'image-cropper-overlay', defaults: ['var(--backdrop)'] },
  { name: 'image-cropper-padding', component: 'image-cropper', defaults: ['0.75rem'] },
  { name: 'image-cropper-radius', component: 'image-cropper', defaults: ['var(--radius-lg)'] },
  { name: 'image-cropper-selection-border', component: 'image-cropper-selection', defaults: ['var(--on-media)'] },
  { name: 'image-cropper-selection-border-width', component: 'image-cropper-selection', defaults: ['1px'] },
  { name: 'image-viewer-arrow-radius', component: 'image-viewer-arrow', defaults: ['var(--radius-pill)'] },
  { name: 'image-viewer-bg', component: 'image-viewer', defaults: ['var(--surface-page)'] },
  { name: 'image-viewer-caption-font-size', component: 'image-viewer-caption', defaults: ['var(--text-sm)'] },
  { name: 'image-viewer-caption-line-height', component: 'image-viewer-caption', defaults: ['var(--text-sm--line-height)'] },
  { name: 'image-viewer-caption-text', component: 'image-viewer-caption', defaults: ['var(--text-neutral-muted)'] },
  { name: 'image-viewer-counter-font-size', component: 'image-viewer-counter', defaults: ['var(--text-sm)'] },
  { name: 'image-viewer-counter-line-height', component: 'image-viewer-counter', defaults: ['var(--text-sm--line-height)'] },
  { name: 'image-viewer-counter-text', component: 'image-viewer-counter', defaults: ['var(--text-neutral-muted)'] },
  { name: 'image-viewer-text', component: 'image-viewer', defaults: ['var(--text-neutral)'] },
  { name: 'image-viewer-thumbnail-bg', component: 'image-viewer-thumbnail', defaults: ['var(--surface-muted)'] },
  { name: 'image-viewer-thumbnail-radius', component: 'image-viewer-thumbnail', defaults: ['var(--radius-md)'] },
  { name: 'input-bg', component: 'input', defaults: ['var(--surface)'] },
  { name: 'input-border', component: 'input', defaults: ['var(--border-control)'] },
  { name: 'input-border-hover', component: 'input', defaults: ['var(--border-control-hover)'] },
  { name: 'input-border-width', component: 'input', defaults: ['1px'] },
  { name: 'input-font-size', component: 'input', defaults: ['var(--text-md)'] },
  { name: 'input-height', component: 'input', defaults: ['var(--height-control-md)', 'var(--height-control-sm)', 'var(--height-control-lg)', 'var(--height-control-xl)'] },
  { name: 'input-height-lg', component: 'input', defaults: ['var(--height-control-lg)'] },
  { name: 'input-height-md', component: 'input', defaults: ['var(--height-control-md)'] },
  { name: 'input-height-sm', component: 'input', defaults: ['var(--height-control-sm)'] },
  { name: 'input-height-xl', component: 'input', defaults: ['var(--height-control-xl)'] },
  { name: 'input-line-height', component: 'input', defaults: ['var(--text-md--line-height)'] },
  { name: 'input-padding', component: 'input', defaults: ['0.75rem', '0.5rem', '0.625rem'] },
  { name: 'input-placeholder', component: 'input', defaults: ['var(--text-neutral-subtle)', 'var(--text-neutral-muted)'] },
  { name: 'input-radius', component: 'input', defaults: ['var(--radius-md)'] },
  { name: 'input-text', component: 'input', defaults: ['var(--text-neutral)'] },
  { name: 'kbd-bg', component: 'kbd', defaults: ['transparent'] },
  { name: 'kbd-border', component: 'kbd', defaults: ['var(--border-neutral)'] },
  { name: 'kbd-border-width', component: 'kbd', defaults: ['1px'] },
  { name: 'kbd-font-size', component: 'kbd', defaults: ['var(--text-xs)'] },
  { name: 'kbd-font-weight', component: 'kbd', defaults: ['500'] },
  { name: 'kbd-group-gap', component: 'kbd-group', defaults: ['0.125rem'] },
  { name: 'kbd-height', component: 'kbd', defaults: ['1.25rem'] },
  { name: 'kbd-line-height', component: 'kbd', defaults: ['var(--text-xs--line-height)'] },
  { name: 'kbd-padding', component: 'kbd', defaults: ['0.25rem'] },
  { name: 'kbd-radius', component: 'kbd', defaults: ['var(--radius-sm)'] },
  { name: 'kbd-text', component: 'kbd', defaults: ['var(--text-neutral-muted)'] },
  { name: 'menu-width', component: 'menu', defaults: ['12rem'] },
  { name: 'menubar-bg', component: 'menubar', defaults: ['var(--surface)'] },
  { name: 'menubar-border', component: 'menubar', defaults: ['var(--border-neutral)'] },
  { name: 'menubar-border-width', component: 'menubar', defaults: ['1px'] },
  { name: 'menubar-gap', component: 'menubar', defaults: ['0.25rem'] },
  { name: 'menubar-padding', component: 'menubar', defaults: ['var(--padding-surface-2xs)'] },
  { name: 'menubar-radius', component: 'menubar', defaults: ['var(--radius-lg)'] },
  { name: 'message-bubble-font-size', component: 'message-bubble', defaults: ['var(--text-sm)', 'var(--text-md)'] },
  { name: 'message-bubble-font-size-md', component: 'message-bubble', defaults: ['var(--text-md)'] },
  { name: 'message-bubble-font-size-sm', component: 'message-bubble', defaults: ['var(--text-sm)'] },
  { name: 'message-bubble-line-height', component: 'message-bubble', defaults: ['var(--text-sm--line-height)', 'var(--text-md--line-height)'] },
  { name: 'message-bubble-line-height-md', component: 'message-bubble', defaults: ['var(--text-md--line-height)'] },
  { name: 'message-bubble-line-height-sm', component: 'message-bubble', defaults: ['var(--text-sm--line-height)'] },
  { name: 'message-bubble-muted-font-size', component: 'message-bubble-muted', defaults: ['var(--text-xs)'] },
  { name: 'message-bubble-muted-line-height', component: 'message-bubble-muted', defaults: ['var(--text-xs--line-height)'] },
  { name: 'message-bubble-muted-text', component: 'message-bubble-muted', defaults: ['var(--text-neutral-muted)'] },
  { name: 'message-bubble-neutral-bg', component: 'message-bubble-neutral', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'message-bubble-neutral-text', component: 'message-bubble-neutral', defaults: ['var(--text-neutral)'] },
  { name: 'message-bubble-padding', component: 'message-bubble', defaults: ['calc(0.375rem * var(--density)) calc(0.75rem * var(--density))'] },
  { name: 'message-bubble-primary-bg', component: 'message-bubble-primary', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'message-bubble-primary-text', component: 'message-bubble-primary', defaults: ['var(--text-neutral)'] },
  { name: 'message-bubble-radius', component: 'message-bubble', defaults: ['var(--radius-lg)'] },
  { name: 'message-footer-font-size', component: 'message-footer', defaults: ['var(--text-xs)'] },
  { name: 'message-footer-line-height', component: 'message-footer', defaults: ['var(--text-xs--line-height)'] },
  { name: 'message-footer-text', component: 'message-footer', defaults: ['var(--text-neutral-muted)'] },
  { name: 'message-gap', component: 'message', defaults: ['0.125rem'] },
  { name: 'message-header-font-size', component: 'message-header', defaults: ['var(--text-xs)'] },
  { name: 'message-header-font-weight', component: 'message-header', defaults: ['500'] },
  { name: 'message-header-line-height', component: 'message-header', defaults: ['var(--text-xs--line-height)'] },
  { name: 'message-header-text', component: 'message-header', defaults: ['var(--text-neutral-muted)'] },
  { name: 'message-width', component: 'message', defaults: ['85%'] },
  { name: 'meter-gap', component: 'meter', defaults: ['0.5rem'] },
  { name: 'meter-indicator-bg', component: 'meter-indicator', defaults: ['var(--bg-neutral)', 'var(--tone-bg)'] },
  { name: 'meter-label-font-size', component: 'meter-label', defaults: ['var(--text-sm)'] },
  { name: 'meter-label-font-weight', component: 'meter-label', defaults: ['500'] },
  { name: 'meter-label-line-height', component: 'meter-label', defaults: ['var(--text-sm--line-height)'] },
  { name: 'meter-label-text', component: 'meter-label', defaults: ['var(--text-neutral)'] },
  { name: 'meter-track-bg', component: 'meter-track', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'meter-track-radius', component: 'meter-track', defaults: ['var(--radius-pill)'] },
  { name: 'meter-track-size', component: 'meter-track', defaults: ['0.5rem'] },
  { name: 'meter-value-font-size', component: 'meter-value', defaults: ['var(--text-sm)'] },
  { name: 'meter-value-line-height', component: 'meter-value', defaults: ['var(--text-sm--line-height)'] },
  { name: 'meter-value-text', component: 'meter-value', defaults: ['var(--text-neutral-muted)'] },
  { name: 'navigation-menu-bar-font-size', component: 'navigation-menu-bar', defaults: ['var(--text-md)'] },
  { name: 'navigation-menu-bar-font-weight', component: 'navigation-menu-bar', defaults: ['500'] },
  { name: 'navigation-menu-bar-line-height', component: 'navigation-menu-bar', defaults: ['var(--text-md--line-height)'] },
  { name: 'navigation-menu-bar-padding', component: 'navigation-menu-bar', defaults: ['0.625rem'] },
  { name: 'navigation-menu-bar-selected-border', component: 'navigation-menu-bar-selected', defaults: ['var(--text-primary)'] },
  { name: 'navigation-menu-bar-selected-border-width', component: 'navigation-menu-bar-selected', defaults: ['0.125rem'] },
  { name: 'navigation-menu-bar-selected-text', component: 'navigation-menu-bar-selected', defaults: ['var(--text-neutral)'] },
  { name: 'navigation-menu-bar-text', component: 'navigation-menu-bar', defaults: ['var(--text-neutral-muted)'] },
  { name: 'navigation-menu-bar-text-hover', component: 'navigation-menu-bar', defaults: ['var(--text-neutral)'] },
  { name: 'navigation-menu-gap', component: 'navigation-menu', defaults: ['0.25rem'] },
  { name: 'navigation-menu-item-bg-hover', component: 'navigation-menu-item', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'navigation-menu-item-bg-pressed', component: 'navigation-menu-item', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'navigation-menu-item-font-size', component: 'navigation-menu-item', defaults: ['var(--text-md)'] },
  { name: 'navigation-menu-item-font-weight', component: 'navigation-menu-item', defaults: ['500'] },
  { name: 'navigation-menu-item-gap', component: 'navigation-menu-item', defaults: ['var(--gap-control-xs)'] },
  { name: 'navigation-menu-item-height', component: 'navigation-menu-item', defaults: ['var(--height-control-md)'] },
  { name: 'navigation-menu-item-icon', component: 'navigation-menu-item', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'navigation-menu-item-icon-size', component: 'navigation-menu-item', defaults: ['var(--size-icon-sm)'] },
  { name: 'navigation-menu-item-line-height', component: 'navigation-menu-item', defaults: ['var(--text-md--line-height)'] },
  { name: 'navigation-menu-item-padding', component: 'navigation-menu-item', defaults: ['0.75rem'] },
  { name: 'navigation-menu-item-padding-block', component: 'navigation-menu-item', defaults: ['0.5rem'] },
  { name: 'navigation-menu-item-radius', component: 'navigation-menu-item', defaults: ['var(--radius-md)'] },
  { name: 'navigation-menu-item-selected-bg', component: 'navigation-menu-item-selected', defaults: ['transparent'] },
  { name: 'navigation-menu-item-selected-font-weight', component: 'navigation-menu-item-selected', defaults: ['500'] },
  { name: 'navigation-menu-item-selected-text', component: 'navigation-menu-item-selected', defaults: ['var(--text-neutral)'] },
  { name: 'navigation-menu-item-text', component: 'navigation-menu-item', defaults: ['var(--text-neutral)'] },
  { name: 'otp-input-gap', component: 'otp-input', defaults: ['0.5rem', '0.75rem'] },
  { name: 'otp-input-separator-text', component: 'otp-input-separator', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'otp-input-slot-font-size', component: 'otp-input-slot', defaults: ['var(--text-heading-2)'] },
  { name: 'otp-input-slot-font-weight', component: 'otp-input-slot', defaults: ['var(--text-heading-2--font-weight)'] },
  { name: 'otp-input-slot-line-height', component: 'otp-input-slot', defaults: ['var(--text-heading-2--line-height)'] },
  { name: 'otp-input-slot-radius', component: 'otp-input-slot', defaults: ['var(--radius-lg)'] },
  { name: 'otp-input-slot-size', component: 'otp-input-slot', defaults: ['3rem'] },
  { name: 'pagination-ellipsis-text', component: 'pagination-ellipsis', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'pagination-gap', component: 'pagination', defaults: ['0.25rem'] },
  { name: 'pagination-height', component: 'pagination', defaults: ['var(--height-control-sm)'] },
  { name: 'pagination-icon-size', component: 'pagination', defaults: ['var(--size-icon-sm)'] },
  { name: 'pagination-link-bg-hover', component: 'pagination-link', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'pagination-link-font-size', component: 'pagination-link', defaults: ['var(--text-sm)'] },
  { name: 'pagination-link-line-height', component: 'pagination-link', defaults: ['var(--text-sm--line-height)'] },
  { name: 'pagination-link-padding', component: 'pagination-link', defaults: ['0.5rem'] },
  { name: 'pagination-link-selected-bg', component: 'pagination-link-selected', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'pagination-link-selected-font-weight', component: 'pagination-link-selected', defaults: ['500'] },
  { name: 'pagination-link-selected-text', component: 'pagination-link-selected', defaults: ['var(--text-neutral)'] },
  { name: 'pagination-link-text', component: 'pagination-link', defaults: ['var(--text-neutral)'] },
  { name: 'pagination-link-width', component: 'pagination-link', defaults: ['1.75rem'] },
  { name: 'pagination-radius', component: 'pagination', defaults: ['var(--radius-md)'] },
  { name: 'pagination-step-bg', component: 'pagination-step', defaults: ['var(--surface)'] },
  { name: 'pagination-step-bg-hover', component: 'pagination-step', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'pagination-step-bg-pressed', component: 'pagination-step', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'pagination-step-border', component: 'pagination-step', defaults: ['var(--border-control)'] },
  { name: 'pagination-step-border-width', component: 'pagination-step', defaults: ['1px'] },
  { name: 'pagination-step-font-size', component: 'pagination-step', defaults: ['var(--text-md)'] },
  { name: 'pagination-step-font-weight', component: 'pagination-step', defaults: ['500'] },
  { name: 'pagination-step-line-height', component: 'pagination-step', defaults: ['var(--text-md--line-height)'] },
  { name: 'pagination-step-padding', component: 'pagination-step', defaults: ['var(--padding-control-sm)'] },
  { name: 'pagination-step-text', component: 'pagination-step', defaults: ['var(--text-neutral)'] },
  { name: 'popover-description-font-size', component: 'popover-description', defaults: ['var(--text-md)'] },
  { name: 'popover-description-line-height', component: 'popover-description', defaults: ['var(--text-md--line-height)'] },
  { name: 'popover-description-text', component: 'popover-description', defaults: ['var(--text-neutral-muted)'] },
  { name: 'popover-gap', component: 'popover', defaults: ['1rem'] },
  { name: 'popover-padding', component: 'popover', defaults: ['var(--padding-surface-md)'] },
  { name: 'popover-title-font-size', component: 'popover-title', defaults: ['var(--text-heading-3)'] },
  { name: 'popover-title-font-weight', component: 'popover-title', defaults: ['var(--text-heading-3--font-weight)'] },
  { name: 'popover-title-line-height', component: 'popover-title', defaults: ['var(--text-heading-3--line-height)'] },
  { name: 'popover-title-text', component: 'popover-title', defaults: ['var(--text-neutral)'] },
  { name: 'popup-bg', component: 'popup', defaults: ['var(--surface-overlay)'] },
  { name: 'popup-border', component: 'popup', defaults: ['var(--border-neutral)'] },
  { name: 'popup-border-width', component: 'popup', defaults: ['1px'] },
  { name: 'popup-height', component: 'popup', defaults: ['25rem', 'var(--available-height)'] },
  { name: 'popup-item-bg-hover', component: 'popup-item', defaults: ['var(--bg-neutral-subtle)', 'var(--bg-neutral-subtle-hover)'] },
  { name: 'popup-item-bg-pressed', component: 'popup-item', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'popup-item-font-size', component: 'popup-item', defaults: ['var(--text-md)'] },
  { name: 'popup-item-gap', component: 'popup-item', defaults: ['0.75rem', 'var(--gap-control-md)', '1rem', '0.5rem'] },
  { name: 'popup-item-height', component: 'popup-item', defaults: ['var(--height-control-md)', 'var(--height-control-lg)'] },
  { name: 'popup-item-icon', component: 'popup-item', defaults: ['var(--text-neutral-subtle)', 'var(--text-neutral-muted)'] },
  { name: 'popup-item-icon-hover', component: 'popup-item', defaults: ['var(--text-neutral-subtle)', 'var(--text-neutral-muted)'] },
  { name: 'popup-item-icon-size', component: 'popup-item', defaults: ['var(--size-icon-md)', 'var(--size-icon-sm)'] },
  { name: 'popup-item-line-height', component: 'popup-item', defaults: ['var(--text-md--line-height)'] },
  { name: 'popup-item-padding', component: 'popup-item', defaults: ['0.5rem', '0.625rem'] },
  { name: 'popup-item-radius', component: 'popup-item', defaults: ['var(--radius-md)'] },
  { name: 'popup-item-selected-bg', component: 'popup-item-selected', defaults: ['transparent', 'var(--bg-primary-subtle)', 'var(--bg-neutral-subtle)'] },
  { name: 'popup-item-selected-font-weight', component: 'popup-item-selected', defaults: ['500'] },
  { name: 'popup-item-selected-icon', component: 'popup-item-selected', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'popup-item-selected-text', component: 'popup-item-selected', defaults: ['var(--text-neutral)', 'var(--text-primary)'] },
  { name: 'popup-item-text', component: 'popup-item', defaults: ['var(--text-neutral)'] },
  { name: 'popup-item-text-hover', component: 'popup-item', defaults: ['var(--text-neutral)'] },
  { name: 'popup-label-font-size', component: 'popup-label', defaults: ['var(--text-xs)'] },
  { name: 'popup-label-font-weight', component: 'popup-label', defaults: ['500'] },
  { name: 'popup-label-line-height', component: 'popup-label', defaults: ['var(--text-xs--line-height)'] },
  { name: 'popup-label-text', component: 'popup-label', defaults: ['var(--text-neutral-subtle)', 'var(--text-neutral-muted)'] },
  { name: 'popup-padding', component: 'popup', defaults: ['var(--padding-surface-2xs)', 'var(--padding-surface-xs)', 'var(--padding-surface-sm)', '0.5rem'] },
  { name: 'popup-radius', component: 'popup', defaults: ['var(--radius-lg)'] },
  { name: 'popup-separator-border', component: 'popup-separator', defaults: ['var(--border-neutral)'] },
  { name: 'popup-shadow', component: 'popup', defaults: ['var(--elevation-overlay)'] },
  { name: 'popup-text', component: 'popup', defaults: ['var(--text-neutral)'] },
  { name: 'progress-gap', component: 'progress', defaults: ['0.5rem'] },
  { name: 'progress-indicator-bg', component: 'progress-indicator', defaults: ['var(--bg-neutral)', 'var(--tone-bg)'] },
  { name: 'progress-label-font-size', component: 'progress-label', defaults: ['var(--text-sm)'] },
  { name: 'progress-label-font-weight', component: 'progress-label', defaults: ['500'] },
  { name: 'progress-label-line-height', component: 'progress-label', defaults: ['var(--text-sm--line-height)'] },
  { name: 'progress-label-text', component: 'progress-label', defaults: ['var(--text-neutral)'] },
  { name: 'progress-ring-indicator-bg', component: 'progress-ring-indicator', defaults: ['var(--text-primary)', 'var(--text-neutral-muted)', 'var(--tone-text)'] },
  { name: 'progress-ring-mark-bg', component: 'progress-ring-mark', defaults: ['var(--text-neutral)'] },
  { name: 'progress-ring-size', component: 'progress-ring', defaults: ['5rem', '4rem', '6rem'] },
  { name: 'progress-ring-size-lg', component: 'progress-ring', defaults: ['6rem'] },
  { name: 'progress-ring-size-md', component: 'progress-ring', defaults: ['5rem'] },
  { name: 'progress-ring-size-sm', component: 'progress-ring', defaults: ['4rem'] },
  { name: 'progress-ring-track-bg', component: 'progress-ring-track', defaults: ['color-mix(in oklab, var(--text-neutral-subtle) 30%, transparent)'] },
  { name: 'progress-track-bg', component: 'progress-track', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'progress-track-radius', component: 'progress-track', defaults: ['var(--radius-pill)'] },
  { name: 'progress-track-size', component: 'progress-track', defaults: ['0.5rem'] },
  { name: 'progress-value-font-size', component: 'progress-value', defaults: ['var(--text-sm)'] },
  { name: 'progress-value-line-height', component: 'progress-value', defaults: ['var(--text-sm--line-height)'] },
  { name: 'progress-value-text', component: 'progress-value', defaults: ['var(--text-neutral-muted)'] },
  { name: 'radio-bg', component: 'radio', defaults: ['var(--surface)'] },
  { name: 'radio-border', component: 'radio', defaults: ['var(--border-control)'] },
  { name: 'radio-border-hover', component: 'radio', defaults: ['var(--border-control-hover)'] },
  { name: 'radio-border-width', component: 'radio', defaults: ['1px'] },
  { name: 'radio-group-gap', component: 'radio-group', defaults: ['0.5rem'] },
  { name: 'radio-indicator-size', component: 'radio-indicator', defaults: ['0.375rem'] },
  { name: 'radio-selected-bg', component: 'radio-selected', defaults: ['var(--bg-primary)'] },
  { name: 'radio-selected-border', component: 'radio-selected', defaults: ['var(--border-primary)'] },
  { name: 'radio-selected-text', component: 'radio-selected', defaults: ['var(--text-on-primary)'] },
  { name: 'radio-size', component: 'radio', defaults: ['1rem'] },
  { name: 'radio-tile-bg', component: 'radio-tile', defaults: ['var(--surface)'] },
  { name: 'radio-tile-bg-hover', component: 'radio-tile', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'radio-tile-border', component: 'radio-tile', defaults: ['var(--border-neutral)'] },
  { name: 'radio-tile-border-hover', component: 'radio-tile', defaults: ['var(--border-control-hover)'] },
  { name: 'radio-tile-icon-size', component: 'radio-tile', defaults: ['var(--size-icon-md)'] },
  { name: 'radio-tile-radius', component: 'radio-tile', defaults: ['var(--radius-md)'] },
  { name: 'radio-tile-selected-bg', component: 'radio-tile-selected', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'radio-tile-selected-border', component: 'radio-tile-selected', defaults: ['var(--border-primary)'] },
  { name: 'radio-tile-selected-text', component: 'radio-tile-selected', defaults: ['var(--text-primary)'] },
  { name: 'radio-tile-size', component: 'radio-tile', defaults: ['var(--size-control-lg)'] },
  { name: 'radio-tile-text', component: 'radio-tile', defaults: ['var(--text-neutral-muted)'] },
  { name: 'row-bg-hover', component: 'row', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'row-font-size', component: 'row', defaults: ['var(--text-md)'] },
  { name: 'row-gap', component: 'row', defaults: ['0.75rem'] },
  { name: 'row-line-height', component: 'row', defaults: ['var(--text-md--line-height)'] },
  { name: 'row-list-border', component: 'row-list', defaults: ['var(--border-neutral)'] },
  { name: 'row-list-border-width', component: 'row-list', defaults: ['1px'] },
  { name: 'row-meta-font-size', component: 'row-meta', defaults: ['var(--text-xs)'] },
  { name: 'row-meta-line-height', component: 'row-meta', defaults: ['var(--text-xs--line-height)'] },
  { name: 'row-meta-text', component: 'row-meta', defaults: ['var(--text-neutral-muted)'] },
  { name: 'row-padding', component: 'row', defaults: ['0.5rem', '1rem'] },
  { name: 'row-padding-block', component: 'row', defaults: ['0.5rem', '0.75rem'] },
  { name: 'row-radius', component: 'row', defaults: ['var(--radius-md)'] },
  { name: 'row-text', component: 'row', defaults: ['var(--text-neutral)'] },
  { name: 'row-title-font-size', component: 'row-title', defaults: ['var(--text-md)'] },
  { name: 'row-title-font-weight', component: 'row-title', defaults: ['500'] },
  { name: 'row-title-line-height', component: 'row-title', defaults: ['var(--text-md--line-height)'] },
  { name: 'row-title-text', component: 'row-title', defaults: ['var(--text-neutral)'] },
  { name: 'scroll-area-button-bg', component: 'scroll-area-button', defaults: ['var(--surface-overlay)'] },
  { name: 'scroll-area-button-bg-hover', component: 'scroll-area-button', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'scroll-area-button-border', component: 'scroll-area-button', defaults: ['var(--border-neutral)'] },
  { name: 'scroll-area-button-border-width', component: 'scroll-area-button', defaults: ['1px'] },
  { name: 'scroll-area-button-icon-size', component: 'scroll-area-button', defaults: ['var(--size-icon-md)'] },
  { name: 'scroll-area-button-radius', component: 'scroll-area-button', defaults: ['var(--radius-pill)'] },
  { name: 'scroll-area-button-shadow', component: 'scroll-area-button', defaults: ['var(--elevation-raised)'] },
  { name: 'scroll-area-button-size', component: 'scroll-area-button', defaults: ['var(--size-control-md)'] },
  { name: 'scroll-area-button-text', component: 'scroll-area-button', defaults: ['var(--text-neutral)'] },
  { name: 'scroll-area-scrollbar-size', component: 'scroll-area-scrollbar', defaults: ['0.625rem'] },
  { name: 'scroll-area-thumb-bg', component: 'scroll-area-thumb', defaults: ['var(--border-control)'] },
  { name: 'scroll-area-thumb-radius', component: 'scroll-area-thumb', defaults: ['var(--radius-pill)'] },
  { name: 'scroll-fade-end-size', component: 'scroll-fade-end', defaults: ['1.5rem'] },
  { name: 'scroll-fade-size', component: 'scroll-fade', defaults: ['1.5rem'] },
  { name: 'scroll-fade-start-size', component: 'scroll-fade-start', defaults: ['1.5rem'] },
  { name: 'segmented-control-bg', component: 'segmented-control', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'segmented-control-gap', component: 'segmented-control', defaults: ['0.125rem'] },
  { name: 'segmented-control-item-font-size', component: 'segmented-control-item', defaults: ['var(--text-xs)', 'var(--text-sm)'] },
  { name: 'segmented-control-item-font-size-lg', component: 'segmented-control-item', defaults: ['var(--text-sm)'] },
  { name: 'segmented-control-item-font-size-md', component: 'segmented-control-item', defaults: ['var(--text-xs)'] },
  { name: 'segmented-control-item-font-size-sm', component: 'segmented-control-item', defaults: ['var(--text-xs)'] },
  { name: 'segmented-control-item-font-weight', component: 'segmented-control-item', defaults: ['500'] },
  { name: 'segmented-control-item-gap', component: 'segmented-control-item', defaults: ['var(--gap-control-md)', 'var(--gap-control-sm)'] },
  { name: 'segmented-control-item-gap-lg', component: 'segmented-control-item', defaults: ['var(--gap-control-md)'] },
  { name: 'segmented-control-item-gap-md', component: 'segmented-control-item', defaults: ['var(--gap-control-md)'] },
  { name: 'segmented-control-item-gap-sm', component: 'segmented-control-item', defaults: ['var(--gap-control-sm)'] },
  { name: 'segmented-control-item-height', component: 'segmented-control-item', defaults: ['var(--height-control-sm)', '1.5rem', 'var(--height-control-md)'] },
  { name: 'segmented-control-item-height-lg', component: 'segmented-control-item', defaults: ['var(--height-control-md)'] },
  { name: 'segmented-control-item-height-md', component: 'segmented-control-item', defaults: ['var(--height-control-sm)'] },
  { name: 'segmented-control-item-height-sm', component: 'segmented-control-item', defaults: ['1.5rem'] },
  { name: 'segmented-control-item-icon-size', component: 'segmented-control-item', defaults: ['var(--size-icon-md)', 'var(--size-icon-sm)'] },
  { name: 'segmented-control-item-icon-size-lg', component: 'segmented-control-item', defaults: ['var(--size-icon-md)'] },
  { name: 'segmented-control-item-icon-size-md', component: 'segmented-control-item', defaults: ['var(--size-icon-md)'] },
  { name: 'segmented-control-item-icon-size-sm', component: 'segmented-control-item', defaults: ['var(--size-icon-sm)'] },
  { name: 'segmented-control-item-line-height', component: 'segmented-control-item', defaults: ['var(--text-xs--line-height)', 'var(--text-sm--line-height)'] },
  { name: 'segmented-control-item-line-height-lg', component: 'segmented-control-item', defaults: ['var(--text-sm--line-height)'] },
  { name: 'segmented-control-item-line-height-md', component: 'segmented-control-item', defaults: ['var(--text-xs--line-height)'] },
  { name: 'segmented-control-item-line-height-sm', component: 'segmented-control-item', defaults: ['var(--text-xs--line-height)'] },
  { name: 'segmented-control-item-padding', component: 'segmented-control-item', defaults: ['var(--padding-control-sm)', '0.5rem', 'var(--padding-control-md)'] },
  { name: 'segmented-control-item-padding-lg', component: 'segmented-control-item', defaults: ['var(--padding-control-md)'] },
  { name: 'segmented-control-item-padding-md', component: 'segmented-control-item', defaults: ['var(--padding-control-sm)'] },
  { name: 'segmented-control-item-padding-sm', component: 'segmented-control-item', defaults: ['0.5rem'] },
  { name: 'segmented-control-item-radius', component: 'segmented-control-item', defaults: ['var(--radius-sm)'] },
  { name: 'segmented-control-item-selected-bg', component: 'segmented-control-item-selected', defaults: ['var(--surface)'] },
  { name: 'segmented-control-item-selected-shadow', component: 'segmented-control-item-selected', defaults: ['var(--elevation-raised)'] },
  { name: 'segmented-control-item-selected-text', component: 'segmented-control-item-selected', defaults: ['var(--text-neutral)'] },
  { name: 'segmented-control-item-text', component: 'segmented-control-item', defaults: ['var(--text-neutral-muted)'] },
  { name: 'segmented-control-item-text-hover', component: 'segmented-control-item', defaults: ['var(--text-neutral)'] },
  { name: 'segmented-control-padding', component: 'segmented-control', defaults: ['0.125rem'] },
  { name: 'segmented-control-radius', component: 'segmented-control', defaults: ['var(--radius-md)'] },
  { name: 'separator-border', component: 'separator', defaults: ['var(--border-neutral)'] },
  { name: 'separator-border-width', component: 'separator', defaults: ['1px'] },
  { name: 'sheet-padding', component: 'sheet', defaults: ['1rem'] },
  { name: 'sheet-radius', component: 'sheet', defaults: ['var(--radius-xl)'] },
  { name: 'sheet-shadow', component: 'sheet', defaults: ['var(--elevation-sheet)'] },
  { name: 'sidebar-badge-bg', component: 'sidebar-badge', defaults: ['var(--surface-muted)'] },
  { name: 'sidebar-badge-radius', component: 'sidebar-badge', defaults: ['var(--radius-pill)'] },
  { name: 'sidebar-badge-text', component: 'sidebar-badge', defaults: ['var(--text-neutral)'] },
  { name: 'sidebar-bg', component: 'sidebar', defaults: ['var(--surface)'] },
  { name: 'sidebar-border', component: 'sidebar', defaults: ['var(--border-neutral)'] },
  { name: 'sidebar-border-width', component: 'sidebar', defaults: ['1px'] },
  { name: 'sidebar-footer-text', component: 'sidebar-footer', defaults: ['var(--text-neutral-muted)'] },
  { name: 'sidebar-gap', component: 'sidebar', defaults: ['1rem'] },
  { name: 'sidebar-inset-bg', component: 'sidebar-inset', defaults: ['var(--surface)'] },
  { name: 'sidebar-inset-border', component: 'sidebar-inset', defaults: ['var(--border-neutral)'] },
  { name: 'sidebar-inset-radius', component: 'sidebar-inset', defaults: ['var(--radius-lg)'] },
  { name: 'sidebar-inset-shadow', component: 'sidebar-inset', defaults: ['var(--elevation-raised)'] },
  { name: 'sidebar-item-bg-hover', component: 'sidebar-item', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'sidebar-item-bg-pressed', component: 'sidebar-item', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'sidebar-item-font-size', component: 'sidebar-item', defaults: ['var(--text-sm)'] },
  { name: 'sidebar-item-font-weight', component: 'sidebar-item', defaults: ['inherit'] },
  { name: 'sidebar-item-gap', component: 'sidebar-item', defaults: ['0.5rem'] },
  { name: 'sidebar-item-height', component: 'sidebar-item', defaults: ['var(--height-control-sm)'] },
  { name: 'sidebar-item-icon', component: 'sidebar-item', defaults: ['var(--text-neutral-muted)', 'var(--text-neutral-subtle)'] },
  { name: 'sidebar-item-icon-hover', component: 'sidebar-item', defaults: ['var(--text-neutral-muted)'] },
  { name: 'sidebar-item-icon-size', component: 'sidebar-item', defaults: ['var(--size-icon-sm)', 'var(--size-icon-md)'] },
  { name: 'sidebar-item-line-height', component: 'sidebar-item', defaults: ['var(--text-sm--line-height)'] },
  { name: 'sidebar-item-radius', component: 'sidebar-item', defaults: ['var(--radius-md)'] },
  { name: 'sidebar-item-selected-bg', component: 'sidebar-item-selected', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'sidebar-item-selected-font-weight', component: 'sidebar-item-selected', defaults: ['500'] },
  { name: 'sidebar-item-selected-icon', component: 'sidebar-item-selected', defaults: ['var(--text-neutral)'] },
  { name: 'sidebar-item-selected-text', component: 'sidebar-item-selected', defaults: ['var(--text-neutral)'] },
  { name: 'sidebar-item-text', component: 'sidebar-item', defaults: ['var(--text-neutral)'] },
  { name: 'sidebar-item-text-hover', component: 'sidebar-item', defaults: ['var(--text-neutral)'] },
  { name: 'sidebar-label-font-size', component: 'sidebar-label', defaults: ['var(--text-xs)'] },
  { name: 'sidebar-label-font-weight', component: 'sidebar-label', defaults: ['500'] },
  { name: 'sidebar-label-line-height', component: 'sidebar-label', defaults: ['var(--text-xs--line-height)'] },
  { name: 'sidebar-label-text', component: 'sidebar-label', defaults: ['var(--text-neutral-muted)'] },
  { name: 'sidebar-menu-gap', component: 'sidebar-menu', defaults: ['1px'] },
  { name: 'sidebar-padding', component: 'sidebar', defaults: ['var(--padding-surface-sm)'] },
  { name: 'sidebar-radius', component: 'sidebar', defaults: ['var(--radius-lg)'] },
  { name: 'sidebar-separator-border', component: 'sidebar-separator', defaults: ['var(--border-neutral)'] },
  { name: 'sidebar-shadow', component: 'sidebar', defaults: ['var(--elevation-raised)'] },
  { name: 'sidebar-sub-item-font-size', component: 'sidebar-sub-item', defaults: ['var(--text-sm)'] },
  { name: 'sidebar-sub-item-height', component: 'sidebar-sub-item', defaults: ['var(--height-control-md)'] },
  { name: 'sidebar-sub-item-line-height', component: 'sidebar-sub-item', defaults: ['var(--text-sm--line-height)'] },
  { name: 'sidebar-sub-item-padding', component: 'sidebar-sub-item', defaults: ['0.5rem'] },
  { name: 'sidebar-sub-item-text', component: 'sidebar-sub-item', defaults: ['var(--text-neutral-muted)'] },
  { name: 'sidebar-text', component: 'sidebar', defaults: ['var(--text-neutral)'] },
  { name: 'skeleton-bg', component: 'skeleton', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'skeleton-radius', component: 'skeleton', defaults: ['var(--radius-md)'] },
  { name: 'skip-nav-bg', component: 'skip-nav', defaults: ['var(--surface)'] },
  { name: 'skip-nav-font-size', component: 'skip-nav', defaults: ['var(--text-sm)'] },
  { name: 'skip-nav-font-weight', component: 'skip-nav', defaults: ['500'] },
  { name: 'skip-nav-line-height', component: 'skip-nav', defaults: ['var(--text-sm--line-height)'] },
  { name: 'skip-nav-padding', component: 'skip-nav', defaults: ['0.5rem 0.75rem'] },
  { name: 'skip-nav-radius', component: 'skip-nav', defaults: ['var(--radius-md)'] },
  { name: 'skip-nav-shadow', component: 'skip-nav', defaults: ['var(--elevation-overlay)'] },
  { name: 'skip-nav-text', component: 'skip-nav', defaults: ['var(--text-neutral)'] },
  { name: 'slider-gap', component: 'slider', defaults: ['0.5rem'] },
  { name: 'slider-indicator-bg', component: 'slider-indicator', defaults: ['var(--bg-primary)'] },
  { name: 'slider-thumb-bg', component: 'slider-thumb', defaults: ['var(--surface)'] },
  { name: 'slider-thumb-border', component: 'slider-thumb', defaults: ['var(--border-primary)'] },
  { name: 'slider-thumb-border-width', component: 'slider-thumb', defaults: ['2px'] },
  { name: 'slider-thumb-radius', component: 'slider-thumb', defaults: ['var(--radius-pill)'] },
  { name: 'slider-thumb-shadow', component: 'slider-thumb', defaults: ['var(--elevation-raised)'] },
  { name: 'slider-thumb-size', component: 'slider-thumb', defaults: ['1rem'] },
  { name: 'slider-track-bg', component: 'slider-track', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'slider-track-radius', component: 'slider-track', defaults: ['var(--radius-pill)'] },
  { name: 'slider-track-size', component: 'slider-track', defaults: ['0.375rem'] },
  { name: 'slider-value-font-size', component: 'slider-value', defaults: ['var(--text-sm)'] },
  { name: 'slider-value-line-height', component: 'slider-value', defaults: ['var(--text-sm--line-height)'] },
  { name: 'slider-value-text', component: 'slider-value', defaults: ['var(--text-neutral-muted)'] },
  { name: 'sortable-handle-icon-size', component: 'sortable-handle', defaults: ['var(--size-icon-md)'] },
  { name: 'sortable-handle-radius', component: 'sortable-handle', defaults: ['var(--radius-sm)'] },
  { name: 'sortable-handle-text', component: 'sortable-handle', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'sortable-handle-text-hover', component: 'sortable-handle', defaults: ['var(--text-neutral)'] },
  { name: 'sortable-item-radius', component: 'sortable-item', defaults: ['var(--radius-md)'] },
  { name: 'sortable-item-shadow', component: 'sortable-item', defaults: ['var(--elevation-overlay)'] },
  { name: 'spinner-size', component: 'spinner', defaults: ['var(--size-icon-md)'] },
  { name: 'status-font-size', component: 'status', defaults: ['var(--text-sm)', 'var(--text-xs)', 'var(--text-md)'] },
  { name: 'status-font-size-lg', component: 'status', defaults: ['var(--text-md)'] },
  { name: 'status-font-size-md', component: 'status', defaults: ['var(--text-sm)'] },
  { name: 'status-font-size-sm', component: 'status', defaults: ['var(--text-xs)'] },
  { name: 'status-gap', component: 'status', defaults: ['0.5rem', '0.375rem'] },
  { name: 'status-gap-lg', component: 'status', defaults: ['0.5rem'] },
  { name: 'status-gap-md', component: 'status', defaults: ['0.5rem'] },
  { name: 'status-gap-sm', component: 'status', defaults: ['0.375rem'] },
  { name: 'status-indicator-bg', component: 'status-indicator', defaults: ['var(--text-neutral-subtle)', 'var(--tone-text)'] },
  { name: 'status-indicator-radius', component: 'status-indicator', defaults: ['calc(infinity * 1px)'] },
  { name: 'status-indicator-size', component: 'status-indicator', defaults: ['0.4375rem', '0.375rem', '0.5rem'] },
  { name: 'status-indicator-size-lg', component: 'status-indicator', defaults: ['0.5rem'] },
  { name: 'status-indicator-size-md', component: 'status-indicator', defaults: ['0.4375rem'] },
  { name: 'status-indicator-size-sm', component: 'status-indicator', defaults: ['0.375rem'] },
  { name: 'status-line-height', component: 'status', defaults: ['var(--text-sm--line-height)', 'var(--text-xs--line-height)', 'var(--text-md--line-height)'] },
  { name: 'status-line-height-lg', component: 'status', defaults: ['var(--text-md--line-height)'] },
  { name: 'status-line-height-md', component: 'status', defaults: ['var(--text-sm--line-height)'] },
  { name: 'status-line-height-sm', component: 'status', defaults: ['var(--text-xs--line-height)'] },
  { name: 'status-text', component: 'status', defaults: ['var(--text-neutral)'] },
  { name: 'stepper-description-font-size', component: 'stepper-description', defaults: ['var(--text-sm)'] },
  { name: 'stepper-description-line-height', component: 'stepper-description', defaults: ['var(--text-sm--line-height)'] },
  { name: 'stepper-description-text', component: 'stepper-description', defaults: ['var(--text-neutral-muted)'] },
  { name: 'stepper-gap', component: 'stepper', defaults: ['1.25rem'] },
  { name: 'stepper-indicator-bg', component: 'stepper-indicator', defaults: ['var(--surface)'] },
  { name: 'stepper-indicator-bg-hover', component: 'stepper-indicator', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'stepper-indicator-border', component: 'stepper-indicator', defaults: ['var(--border-control)'] },
  { name: 'stepper-indicator-border-width', component: 'stepper-indicator', defaults: ['1px'] },
  { name: 'stepper-indicator-complete-bg', component: 'stepper-indicator-complete', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'stepper-indicator-complete-border', component: 'stepper-indicator-complete', defaults: ['var(--border-primary)'] },
  { name: 'stepper-indicator-complete-text', component: 'stepper-indicator-complete', defaults: ['var(--text-primary)'] },
  { name: 'stepper-indicator-font-size', component: 'stepper-indicator', defaults: ['var(--text-sm)'] },
  { name: 'stepper-indicator-font-weight', component: 'stepper-indicator', defaults: ['500'] },
  { name: 'stepper-indicator-icon-size', component: 'stepper-indicator', defaults: ['var(--size-icon-sm)'] },
  { name: 'stepper-indicator-line-height', component: 'stepper-indicator', defaults: ['var(--text-sm--line-height)'] },
  { name: 'stepper-indicator-radius', component: 'stepper-indicator', defaults: ['var(--radius-pill)'] },
  { name: 'stepper-indicator-selected-bg', component: 'stepper-indicator-selected', defaults: ['var(--bg-primary)'] },
  { name: 'stepper-indicator-selected-border', component: 'stepper-indicator-selected', defaults: ['transparent'] },
  { name: 'stepper-indicator-selected-text', component: 'stepper-indicator-selected', defaults: ['var(--text-on-primary)'] },
  { name: 'stepper-indicator-size', component: 'stepper-indicator', defaults: ['1.75rem'] },
  { name: 'stepper-indicator-text', component: 'stepper-indicator', defaults: ['var(--text-neutral-muted)'] },
  { name: 'stepper-separator-bg', component: 'stepper-separator', defaults: ['var(--border-neutral)'] },
  { name: 'stepper-separator-complete-bg', component: 'stepper-separator-complete', defaults: ['var(--bg-primary)'] },
  { name: 'stepper-separator-size', component: 'stepper-separator', defaults: ['1px'] },
  { name: 'stepper-title-font-size', component: 'stepper-title', defaults: ['var(--text-md)'] },
  { name: 'stepper-title-font-weight', component: 'stepper-title', defaults: ['500'] },
  { name: 'stepper-title-line-height', component: 'stepper-title', defaults: ['var(--text-md--line-height)'] },
  { name: 'stepper-title-selected-text', component: 'stepper-title-selected', defaults: ['var(--text-neutral)'] },
  { name: 'stepper-title-text', component: 'stepper-title', defaults: ['var(--text-neutral-muted)'] },
  { name: 'switch-bg', component: 'switch', defaults: ['var(--border-control)'] },
  { name: 'switch-height', component: 'switch', defaults: ['1.25rem'] },
  { name: 'switch-padding', component: 'switch', defaults: ['0.125rem'] },
  { name: 'switch-radius', component: 'switch', defaults: ['var(--radius-pill)'] },
  { name: 'switch-selected-bg', component: 'switch-selected', defaults: ['var(--bg-primary)'] },
  { name: 'switch-thumb-bg', component: 'switch-thumb', defaults: ['var(--surface)'] },
  { name: 'switch-thumb-radius', component: 'switch-thumb', defaults: ['var(--radius-pill)'] },
  { name: 'switch-thumb-shadow', component: 'switch-thumb', defaults: ['var(--elevation-raised)'] },
  { name: 'switch-thumb-size', component: 'switch-thumb', defaults: ['1rem'] },
  { name: 'switch-width', component: 'switch', defaults: ['2.25rem'] },
  { name: 'table-bg', component: 'table', defaults: ['var(--surface)'] },
  { name: 'table-border', component: 'table', defaults: ['var(--border-neutral)'] },
  { name: 'table-border-width', component: 'table', defaults: ['1px'] },
  { name: 'table-card-padding', component: 'table-card', defaults: ['0.75rem'] },
  { name: 'table-cell-padding', component: 'table-cell', defaults: ['0.75rem'] },
  { name: 'table-cell-padding-block', component: 'table-cell', defaults: ['0.75rem', '0.375rem'] },
  { name: 'table-cell-padding-block-md', component: 'table-cell', defaults: ['0.75rem'] },
  { name: 'table-cell-padding-block-sm', component: 'table-cell', defaults: ['0.375rem'] },
  { name: 'table-cell-text', component: 'table-cell', defaults: ['var(--text-neutral)'] },
  { name: 'table-fact-font-size', component: 'table-fact', defaults: ['var(--text-sm)'] },
  { name: 'table-fact-line-height', component: 'table-fact', defaults: ['var(--text-sm--line-height)'] },
  { name: 'table-fact-text', component: 'table-fact', defaults: ['var(--text-neutral)'] },
  { name: 'table-font-size', component: 'table', defaults: ['var(--text-md)', 'var(--text-sm)'] },
  { name: 'table-font-size-md', component: 'table', defaults: ['var(--text-md)'] },
  { name: 'table-font-size-sm', component: 'table', defaults: ['var(--text-sm)'] },
  { name: 'table-footer-bg', component: 'table-footer', defaults: ['var(--surface-muted)'] },
  { name: 'table-footer-font-weight', component: 'table-footer', defaults: ['500'] },
  { name: 'table-frame-footer-font-size', component: 'table-frame-footer', defaults: ['var(--text-sm)'] },
  { name: 'table-frame-footer-height', component: 'table-frame-footer', defaults: ['3.5rem'] },
  { name: 'table-frame-footer-line-height', component: 'table-frame-footer', defaults: ['var(--text-sm--line-height)'] },
  { name: 'table-frame-footer-text', component: 'table-frame-footer', defaults: ['var(--text-neutral-muted)'] },
  { name: 'table-head-bg', component: 'table-head', defaults: ['var(--surface-muted)'] },
  { name: 'table-head-border', component: 'table-head', defaults: ['var(--border-neutral)'] },
  { name: 'table-head-font-size', component: 'table-head', defaults: ['var(--text-sm)'] },
  { name: 'table-head-font-weight', component: 'table-head', defaults: ['500'] },
  { name: 'table-head-height', component: 'table-head', defaults: ['2.5rem', '2rem', '3.5rem'] },
  { name: 'table-head-height-md', component: 'table-head', defaults: ['2.5rem', '3.5rem'] },
  { name: 'table-head-height-sm', component: 'table-head', defaults: ['2rem', '2.5rem'] },
  { name: 'table-head-line-height', component: 'table-head', defaults: ['var(--text-sm--line-height)'] },
  { name: 'table-head-text', component: 'table-head', defaults: ['var(--text-neutral-muted)'] },
  { name: 'table-line-height', component: 'table', defaults: ['var(--text-md--line-height)', 'var(--text-sm--line-height)'] },
  { name: 'table-line-height-md', component: 'table', defaults: ['var(--text-md--line-height)'] },
  { name: 'table-line-height-sm', component: 'table', defaults: ['var(--text-sm--line-height)'] },
  { name: 'table-meta-font-size', component: 'table-meta', defaults: ['var(--text-sm)'] },
  { name: 'table-meta-line-height', component: 'table-meta', defaults: ['var(--text-sm--line-height)'] },
  { name: 'table-meta-text', component: 'table-meta', defaults: ['var(--text-neutral-muted)'] },
  { name: 'table-name-font-weight', component: 'table-name', defaults: ['500'] },
  { name: 'table-name-text', component: 'table-name', defaults: ['var(--text-neutral)'] },
  { name: 'table-padding', component: 'table', defaults: ['var(--padding-surface-md)', 'var(--padding-surface-sm)'] },
  { name: 'table-radius', component: 'table', defaults: ['var(--radius-lg)'] },
  { name: 'table-row-bg-hover', component: 'table-row', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'table-row-border', component: 'table-row', defaults: ['var(--border-neutral)'] },
  { name: 'table-row-border-width', component: 'table-row', defaults: ['1px'] },
  { name: 'table-row-height', component: 'table-row', defaults: ['auto', '3.5rem', '2.5rem'] },
  { name: 'table-row-height-md', component: 'table-row', defaults: ['auto', '3.5rem'] },
  { name: 'table-row-height-sm', component: 'table-row', defaults: ['auto', '2.5rem'] },
  { name: 'table-row-selected-bg', component: 'table-row-selected', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'table-row-selected-bg-hover', component: 'table-row-selected', defaults: ['var(--bg-primary-subtle-hover)'] },
  { name: 'table-shadow', component: 'table', defaults: ['none'] },
  { name: 'tabs-border', component: 'tabs', defaults: ['var(--border-neutral)'] },
  { name: 'tabs-border-width', component: 'tabs', defaults: ['1px'] },
  { name: 'tabs-gap', component: 'tabs', defaults: ['0.75rem'] },
  { name: 'tabs-indicator-bg', component: 'tabs-indicator', defaults: ['var(--text-primary)'] },
  { name: 'tabs-indicator-size', component: 'tabs-indicator', defaults: ['0.125rem'] },
  { name: 'tabs-list-gap', component: 'tabs-list', defaults: ['1.5rem'] },
  { name: 'tabs-tab-count-text', component: 'tabs-tab-count', defaults: ['var(--text-neutral-muted)'] },
  { name: 'tabs-tab-font-size', component: 'tabs-tab', defaults: ['var(--text-xs)', 'var(--text-md)', 'var(--text-sm)'] },
  { name: 'tabs-tab-font-size-md', component: 'tabs-tab', defaults: ['var(--text-xs)', 'var(--text-md)'] },
  { name: 'tabs-tab-font-size-sm', component: 'tabs-tab', defaults: ['var(--text-xs)', 'var(--text-sm)'] },
  { name: 'tabs-tab-font-weight', component: 'tabs-tab', defaults: ['500'] },
  { name: 'tabs-tab-gap', component: 'tabs-tab', defaults: ['var(--gap-control-md)'] },
  { name: 'tabs-tab-gap-md', component: 'tabs-tab', defaults: ['var(--gap-control-md)'] },
  { name: 'tabs-tab-gap-sm', component: 'tabs-tab', defaults: ['var(--gap-control-md)'] },
  { name: 'tabs-tab-height', component: 'tabs-tab', defaults: ['var(--height-control-md)', 'var(--height-control-sm)', 'var(--height-control-lg)'] },
  { name: 'tabs-tab-height-md', component: 'tabs-tab', defaults: ['var(--height-control-md)', 'var(--height-control-lg)'] },
  { name: 'tabs-tab-height-sm', component: 'tabs-tab', defaults: ['var(--height-control-sm)', 'var(--height-control-md)'] },
  { name: 'tabs-tab-icon-size', component: 'tabs-tab', defaults: ['var(--size-icon-md)'] },
  { name: 'tabs-tab-icon-size-md', component: 'tabs-tab', defaults: ['var(--size-icon-md)'] },
  { name: 'tabs-tab-icon-size-sm', component: 'tabs-tab', defaults: ['var(--size-icon-md)'] },
  { name: 'tabs-tab-line-height', component: 'tabs-tab', defaults: ['var(--text-xs--line-height)', 'var(--text-md--line-height)', 'var(--text-sm--line-height)'] },
  { name: 'tabs-tab-line-height-md', component: 'tabs-tab', defaults: ['var(--text-xs--line-height)', 'var(--text-md--line-height)'] },
  { name: 'tabs-tab-line-height-sm', component: 'tabs-tab', defaults: ['var(--text-xs--line-height)', 'var(--text-sm--line-height)'] },
  { name: 'tabs-tab-padding', component: 'tabs-tab', defaults: ['var(--padding-control-md)', 'var(--padding-control-sm)', '0px'] },
  { name: 'tabs-tab-padding-md', component: 'tabs-tab', defaults: ['var(--padding-control-md)', '0px'] },
  { name: 'tabs-tab-padding-sm', component: 'tabs-tab', defaults: ['var(--padding-control-sm)', '0px'] },
  { name: 'tabs-tab-selected-text', component: 'tabs-tab-selected', defaults: ['var(--text-neutral)'] },
  { name: 'tabs-tab-text', component: 'tabs-tab', defaults: ['var(--text-neutral-muted)'] },
  { name: 'tabs-tab-text-hover', component: 'tabs-tab', defaults: ['var(--text-neutral)'] },
  { name: 'text-link-font-weight', component: 'text-link', defaults: ['500'] },
  { name: 'text-link-radius', component: 'text-link', defaults: ['var(--radius-sm)'] },
  { name: 'text-link-text', component: 'text-link', defaults: ['var(--text-primary)'] },
  { name: 'text-link-text-hover', component: 'text-link', defaults: ['var(--text-primary)'] },
  { name: 'textarea-height', component: 'textarea', defaults: ['4rem'] },
  { name: 'textarea-padding-block', component: 'textarea', defaults: ['0.5rem'] },
  { name: 'toast-action-bg', component: 'toast-action', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'toast-action-bg-hover', component: 'toast-action', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'toast-action-bg-pressed', component: 'toast-action', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'toast-action-font-size', component: 'toast-action', defaults: ['var(--text-md)'] },
  { name: 'toast-action-font-weight', component: 'toast-action', defaults: ['500'] },
  { name: 'toast-action-height', component: 'toast-action', defaults: ['var(--height-control-sm)'] },
  { name: 'toast-action-line-height', component: 'toast-action', defaults: ['var(--text-md--line-height)'] },
  { name: 'toast-action-padding', component: 'toast-action', defaults: ['var(--padding-control-sm)'] },
  { name: 'toast-action-radius', component: 'toast-action', defaults: ['var(--radius-md)'] },
  { name: 'toast-action-text', component: 'toast-action', defaults: ['var(--text-neutral)'] },
  { name: 'toast-bg', component: 'toast', defaults: ['var(--surface-overlay)'] },
  { name: 'toast-border', component: 'toast', defaults: ['var(--border-neutral)'] },
  { name: 'toast-border-width', component: 'toast', defaults: ['1px'] },
  { name: 'toast-close-bg-hover', component: 'toast-close', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'toast-close-bg-pressed', component: 'toast-close', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'toast-close-radius', component: 'toast-close', defaults: ['var(--radius-md)'] },
  { name: 'toast-close-text', component: 'toast-close', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'toast-close-text-hover', component: 'toast-close', defaults: ['var(--text-neutral)'] },
  { name: 'toast-description-font-size', component: 'toast-description', defaults: ['var(--text-sm)'] },
  { name: 'toast-description-line-height', component: 'toast-description', defaults: ['var(--text-sm--line-height)'] },
  { name: 'toast-description-text', component: 'toast-description', defaults: ['var(--text-neutral-muted)'] },
  { name: 'toast-gap', component: 'toast', defaults: ['0.75rem'] },
  { name: 'toast-icon-size', component: 'toast', defaults: ['var(--size-icon-md)'] },
  { name: 'toast-padding', component: 'toast', defaults: ['calc(0.875rem * var(--density))'] },
  { name: 'toast-radius', component: 'toast', defaults: ['var(--radius-lg)'] },
  { name: 'toast-region-gap', component: 'toast-region', defaults: ['0.75rem'] },
  { name: 'toast-shadow', component: 'toast', defaults: ['var(--elevation-overlay)'] },
  { name: 'toast-text', component: 'toast', defaults: ['var(--text-neutral)'] },
  { name: 'toast-title-font-size', component: 'toast-title', defaults: ['var(--text-md)'] },
  { name: 'toast-title-font-weight', component: 'toast-title', defaults: ['500'] },
  { name: 'toast-title-line-height', component: 'toast-title', defaults: ['var(--text-md--line-height)'] },
  { name: 'toast-title-text', component: 'toast-title', defaults: ['var(--text-neutral)'] },
  { name: 'toast-width', component: 'toast', defaults: ['22.5rem'] },
  { name: 'toggle-bg', component: 'toggle', defaults: ['transparent'] },
  { name: 'toggle-bg-hover', component: 'toggle', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'toggle-bg-pressed', component: 'toggle', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'toggle-font-size', component: 'toggle', defaults: ['var(--text-md)'] },
  { name: 'toggle-font-weight', component: 'toggle', defaults: ['500'] },
  { name: 'toggle-gap', component: 'toggle', defaults: ['var(--gap-control-md)'] },
  { name: 'toggle-group-gap', component: 'toggle-group', defaults: ['0.25rem'] },
  { name: 'toggle-height', component: 'toggle', defaults: ['var(--height-control-md)'] },
  { name: 'toggle-icon-size', component: 'toggle', defaults: ['var(--size-icon-md)'] },
  { name: 'toggle-line-height', component: 'toggle', defaults: ['var(--text-md--line-height)'] },
  { name: 'toggle-padding', component: 'toggle', defaults: ['0.75rem'] },
  { name: 'toggle-radius', component: 'toggle', defaults: ['var(--radius-md)'] },
  { name: 'toggle-segmented-font-size', component: 'toggle-segmented', defaults: ['var(--text-xs)'] },
  { name: 'toggle-segmented-height', component: 'toggle-segmented', defaults: ['var(--height-control-sm)'] },
  { name: 'toggle-segmented-line-height', component: 'toggle-segmented', defaults: ['var(--text-xs--line-height)'] },
  { name: 'toggle-segmented-padding', component: 'toggle-segmented', defaults: ['var(--padding-control-sm)'] },
  { name: 'toggle-selected-bg', component: 'toggle-selected', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'toggle-selected-bg-hover', component: 'toggle-selected', defaults: ['var(--bg-primary-subtle-hover)'] },
  { name: 'toggle-selected-bg-pressed', component: 'toggle-selected', defaults: ['var(--bg-primary-subtle-pressed)'] },
  { name: 'toggle-selected-text', component: 'toggle-selected', defaults: ['var(--text-primary)'] },
  { name: 'toggle-text', component: 'toggle', defaults: ['var(--text-neutral-muted)'] },
  { name: 'toggle-text-hover', component: 'toggle', defaults: ['var(--text-neutral)'] },
  { name: 'toolbar-bg', component: 'toolbar', defaults: ['var(--surface)'] },
  { name: 'toolbar-border', component: 'toolbar', defaults: ['var(--border-neutral)'] },
  { name: 'toolbar-border-width', component: 'toolbar', defaults: ['1px'] },
  { name: 'toolbar-gap', component: 'toolbar', defaults: ['0.25rem'] },
  { name: 'toolbar-item-bg-hover', component: 'toolbar-item', defaults: ['var(--bg-neutral-subtle-hover)'] },
  { name: 'toolbar-item-bg-pressed', component: 'toolbar-item', defaults: ['var(--bg-neutral-subtle-pressed)'] },
  { name: 'toolbar-item-font-size', component: 'toolbar-item', defaults: ['var(--text-md)'] },
  { name: 'toolbar-item-font-weight', component: 'toolbar-item', defaults: ['500'] },
  { name: 'toolbar-item-gap', component: 'toolbar-item', defaults: ['var(--gap-control-md)'] },
  { name: 'toolbar-item-height', component: 'toolbar-item', defaults: ['var(--height-control-md)'] },
  { name: 'toolbar-item-icon-size', component: 'toolbar-item', defaults: ['var(--size-icon-md)'] },
  { name: 'toolbar-item-line-height', component: 'toolbar-item', defaults: ['var(--text-md--line-height)'] },
  { name: 'toolbar-item-padding', component: 'toolbar-item', defaults: ['var(--padding-control-sm)'] },
  { name: 'toolbar-item-radius', component: 'toolbar-item', defaults: ['max(var(--radius-sm), calc(var(--toolbar-radius, var(--radius-lg)) - var(--toolbar-padding, 0.25rem) - var(--toolbar-border-width, 1px)))'] },
  { name: 'toolbar-item-selected-bg', component: 'toolbar-item-selected', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'toolbar-item-selected-bg-hover', component: 'toolbar-item-selected', defaults: ['var(--bg-primary-subtle-hover)'] },
  { name: 'toolbar-item-selected-bg-pressed', component: 'toolbar-item-selected', defaults: ['var(--bg-primary-subtle-pressed)'] },
  { name: 'toolbar-item-selected-text', component: 'toolbar-item-selected', defaults: ['var(--text-primary)'] },
  { name: 'toolbar-item-text', component: 'toolbar-item', defaults: ['var(--text-neutral)'] },
  { name: 'toolbar-link-text', component: 'toolbar-link', defaults: ['var(--text-neutral-muted)'] },
  { name: 'toolbar-link-text-hover', component: 'toolbar-link', defaults: ['var(--text-neutral)'] },
  { name: 'toolbar-padding', component: 'toolbar', defaults: ['0.25rem'] },
  { name: 'toolbar-radius', component: 'toolbar', defaults: ['var(--radius-lg)'] },
  { name: 'toolbar-separator-border', component: 'toolbar-separator', defaults: ['var(--border-neutral)'] },
  { name: 'toolbar-shadow', component: 'toolbar', defaults: ['var(--elevation-raised)', 'none'] },
  { name: 'tooltip-bg', component: 'tooltip', defaults: ['var(--surface-inverse)'] },
  { name: 'tooltip-font-size', component: 'tooltip', defaults: ['var(--text-xs)'] },
  { name: 'tooltip-font-weight', component: 'tooltip', defaults: ['500'] },
  { name: 'tooltip-line-height', component: 'tooltip', defaults: ['var(--text-xs--line-height)'] },
  { name: 'tooltip-padding', component: 'tooltip', defaults: ['0.25rem 0.5rem'] },
  { name: 'tooltip-radius', component: 'tooltip', defaults: ['var(--radius-sm)'] },
  { name: 'tooltip-shadow', component: 'tooltip', defaults: ['none'] },
  { name: 'tooltip-text', component: 'tooltip', defaults: ['var(--text-inverse)'] },
  { name: 'tooltip-width', component: 'tooltip', defaults: ['18rem'] },
  { name: 'tour-width', component: 'tour', defaults: ['21rem'] },
  { name: 'tree-font-size', component: 'tree', defaults: ['var(--text-md)'] },
  { name: 'tree-group-padding', component: 'tree-group', defaults: ['1.25rem'] },
  { name: 'tree-item-bg-hover', component: 'tree-item', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'tree-item-gap', component: 'tree-item', defaults: ['0.5rem'] },
  { name: 'tree-item-height', component: 'tree-item', defaults: ['2.75rem'] },
  { name: 'tree-item-icon', component: 'tree-item', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'tree-item-icon-size', component: 'tree-item', defaults: ['var(--size-icon-sm)'] },
  { name: 'tree-item-padding', component: 'tree-item', defaults: ['0.5rem'] },
  { name: 'tree-item-radius', component: 'tree-item', defaults: ['var(--radius-md)'] },
  { name: 'tree-item-selected-bg', component: 'tree-item-selected', defaults: ['var(--bg-primary-subtle)'] },
  { name: 'tree-item-selected-font-weight', component: 'tree-item-selected', defaults: ['500'] },
  { name: 'tree-line-height', component: 'tree', defaults: ['var(--text-md--line-height)'] },
  { name: 'tree-text', component: 'tree', defaults: ['var(--text-neutral)'] },
];

/** The name of one of them: what `components` of `defineTheme` takes. */
export type ComponentTokenName =
  | 'accordion-border'
  | 'accordion-border-width'
  | 'accordion-content-font-size'
  | 'accordion-content-line-height'
  | 'accordion-content-padding-block'
  | 'accordion-content-text'
  | 'accordion-trigger-font-size'
  | 'accordion-trigger-font-weight'
  | 'accordion-trigger-gap'
  | 'accordion-trigger-icon'
  | 'accordion-trigger-icon-size'
  | 'accordion-trigger-line-height'
  | 'accordion-trigger-padding-block'
  | 'accordion-trigger-radius'
  | 'accordion-trigger-text'
  | 'action-bar-bg'
  | 'action-bar-border'
  | 'action-bar-border-width'
  | 'action-bar-gap'
  | 'action-bar-label-font-size'
  | 'action-bar-label-font-weight'
  | 'action-bar-label-line-height'
  | 'action-bar-padding'
  | 'action-bar-radius'
  | 'action-bar-shadow'
  | 'action-bar-text'
  | 'alert-bg'
  | 'alert-border'
  | 'alert-border-width'
  | 'alert-font-size'
  | 'alert-gap'
  | 'alert-icon-size'
  | 'alert-line-height'
  | 'alert-padding'
  | 'alert-radius'
  | 'alert-text'
  | 'alert-title-font-size'
  | 'alert-title-font-weight'
  | 'alert-title-line-height'
  | 'alert-title-text'
  | 'audio-player-bg'
  | 'audio-player-border'
  | 'audio-player-border-width'
  | 'audio-player-compact-wave-height'
  | 'audio-player-gap'
  | 'audio-player-line-size'
  | 'audio-player-padding'
  | 'audio-player-play-icon-size'
  | 'audio-player-play-radius'
  | 'audio-player-played-bg'
  | 'audio-player-radius'
  | 'audio-player-thumb-bg'
  | 'audio-player-thumb-size'
  | 'audio-player-time-font-size'
  | 'audio-player-time-line-height'
  | 'audio-player-time-text'
  | 'audio-player-wave-bg'
  | 'audio-player-wave-height'
  | 'avatar-bg'
  | 'avatar-font-size'
  | 'avatar-font-size-lg'
  | 'avatar-font-size-md'
  | 'avatar-font-size-sm'
  | 'avatar-font-weight'
  | 'avatar-group-border'
  | 'avatar-group-border-width'
  | 'avatar-group-count-bg'
  | 'avatar-group-count-text'
  | 'avatar-group-gap'
  | 'avatar-line-height'
  | 'avatar-line-height-lg'
  | 'avatar-line-height-md'
  | 'avatar-line-height-sm'
  | 'avatar-radius'
  | 'avatar-size'
  | 'avatar-size-lg'
  | 'avatar-size-md'
  | 'avatar-size-sm'
  | 'avatar-text'
  | 'badge-border-width'
  | 'badge-font-size'
  | 'badge-font-size-md'
  | 'badge-font-size-sm'
  | 'badge-font-weight'
  | 'badge-gap'
  | 'badge-gap-md'
  | 'badge-gap-sm'
  | 'badge-height'
  | 'badge-height-md'
  | 'badge-height-sm'
  | 'badge-icon-size'
  | 'badge-icon-size-md'
  | 'badge-icon-size-sm'
  | 'badge-line-height'
  | 'badge-line-height-md'
  | 'badge-line-height-sm'
  | 'badge-outline-bg'
  | 'badge-outline-border'
  | 'badge-outline-text'
  | 'badge-padding'
  | 'badge-padding-md'
  | 'badge-padding-sm'
  | 'badge-radius'
  | 'badge-solid-bg'
  | 'badge-solid-text'
  | 'badge-subtle-bg'
  | 'badge-subtle-text'
  | 'breadcrumb-font-size'
  | 'breadcrumb-font-weight'
  | 'breadcrumb-gap'
  | 'breadcrumb-icon-size'
  | 'breadcrumb-line-height'
  | 'breadcrumb-page-font-weight'
  | 'breadcrumb-page-text'
  | 'breadcrumb-separator-text'
  | 'breadcrumb-text'
  | 'breadcrumb-text-hover'
  | 'button-border-width'
  | 'button-font-size'
  | 'button-font-size-lg'
  | 'button-font-size-md'
  | 'button-font-size-sm'
  | 'button-font-size-xl'
  | 'button-font-weight'
  | 'button-gap'
  | 'button-gap-lg'
  | 'button-gap-md'
  | 'button-gap-sm'
  | 'button-gap-xl'
  | 'button-ghost-bg-hover'
  | 'button-ghost-bg-pressed'
  | 'button-ghost-text'
  | 'button-ghost-text-hover'
  | 'button-height'
  | 'button-height-lg'
  | 'button-height-md'
  | 'button-height-sm'
  | 'button-height-xl'
  | 'button-icon-size'
  | 'button-icon-size-lg'
  | 'button-icon-size-md'
  | 'button-icon-size-sm'
  | 'button-icon-size-xl'
  | 'button-line-height'
  | 'button-line-height-lg'
  | 'button-line-height-md'
  | 'button-line-height-sm'
  | 'button-line-height-xl'
  | 'button-link-text'
  | 'button-outline-bg'
  | 'button-outline-bg-hover'
  | 'button-outline-bg-pressed'
  | 'button-outline-border'
  | 'button-outline-text'
  | 'button-padding'
  | 'button-padding-lg'
  | 'button-padding-md'
  | 'button-padding-sm'
  | 'button-padding-xl'
  | 'button-radius'
  | 'button-soft-bg'
  | 'button-soft-bg-hover'
  | 'button-soft-bg-pressed'
  | 'button-soft-text'
  | 'button-solid-bg'
  | 'button-solid-bg-hover'
  | 'button-solid-bg-pressed'
  | 'button-solid-text'
  | 'calendar-caption-font-size'
  | 'calendar-caption-font-weight'
  | 'calendar-caption-line-height'
  | 'calendar-caption-text'
  | 'calendar-day-bg-hover'
  | 'calendar-day-bg-pressed'
  | 'calendar-day-font-size'
  | 'calendar-day-line-height'
  | 'calendar-day-outside-text'
  | 'calendar-day-radius'
  | 'calendar-day-selected-bg'
  | 'calendar-day-selected-bg-hover'
  | 'calendar-day-selected-text'
  | 'calendar-day-size'
  | 'calendar-day-size-lg'
  | 'calendar-day-size-md'
  | 'calendar-day-size-sm'
  | 'calendar-day-text'
  | 'calendar-day-today-text'
  | 'calendar-gap'
  | 'calendar-nav-bg-hover'
  | 'calendar-nav-bg-pressed'
  | 'calendar-nav-icon-size'
  | 'calendar-nav-radius'
  | 'calendar-nav-text'
  | 'calendar-nav-text-hover'
  | 'calendar-padding'
  | 'calendar-range-bg'
  | 'calendar-range-bg-hover'
  | 'calendar-range-text'
  | 'calendar-weekday-font-size'
  | 'calendar-weekday-font-weight'
  | 'calendar-weekday-line-height'
  | 'calendar-weekday-text'
  | 'card-bg'
  | 'card-border'
  | 'card-border-width'
  | 'card-description-font-size'
  | 'card-description-line-height'
  | 'card-footer-gap'
  | 'card-gap'
  | 'card-gap-lg'
  | 'card-gap-md'
  | 'card-gap-sm'
  | 'card-header-gap'
  | 'card-padding'
  | 'card-padding-lg'
  | 'card-padding-md'
  | 'card-padding-sm'
  | 'card-radius'
  | 'card-shadow'
  | 'card-text'
  | 'card-title-font-size'
  | 'card-title-font-size-lg'
  | 'card-title-font-size-md'
  | 'card-title-font-weight'
  | 'card-title-font-weight-lg'
  | 'card-title-font-weight-md'
  | 'card-title-line-height'
  | 'card-title-line-height-lg'
  | 'card-title-line-height-md'
  | 'carousel-button-bg'
  | 'carousel-button-bg-hover'
  | 'carousel-button-bg-pressed'
  | 'carousel-button-border'
  | 'carousel-button-border-width'
  | 'carousel-button-radius'
  | 'carousel-button-text'
  | 'carousel-gap'
  | 'carousel-indicator-bg'
  | 'carousel-indicator-bg-hover'
  | 'carousel-indicator-gap'
  | 'carousel-indicator-radius'
  | 'carousel-indicator-selected-bg'
  | 'carousel-indicator-selected-width'
  | 'carousel-indicator-size'
  | 'carousel-overlay-bg'
  | 'carousel-radius'
  | 'chart-axis-font-size'
  | 'chart-axis-line-height'
  | 'chart-axis-text'
  | 'chart-axis-y-width'
  | 'chart-band-bg'
  | 'chart-band-radius'
  | 'chart-bar-fill-bg'
  | 'chart-bar-font-size'
  | 'chart-bar-gap'
  | 'chart-bar-line-height'
  | 'chart-bar-mark-bg'
  | 'chart-bar-note-text'
  | 'chart-bar-text'
  | 'chart-bar-track-bg'
  | 'chart-bar-track-radius'
  | 'chart-bar-track-size'
  | 'chart-bar-value-font-weight'
  | 'chart-bar-value-text'
  | 'chart-bars-gap'
  | 'chart-column-gap'
  | 'chart-column-radius'
  | 'chart-column-width'
  | 'chart-crosshair-bg'
  | 'chart-crosshair-size'
  | 'chart-description-font-size'
  | 'chart-description-line-height'
  | 'chart-description-text'
  | 'chart-dot-size'
  | 'chart-gap'
  | 'chart-grid-border'
  | 'chart-grid-border-width'
  | 'chart-height'
  | 'chart-legend-font-size'
  | 'chart-legend-gap'
  | 'chart-legend-line-height'
  | 'chart-legend-text'
  | 'chart-line-width'
  | 'chart-point-bg'
  | 'chart-point-border-width'
  | 'chart-point-size'
  | 'chart-swatch-radius'
  | 'chart-swatch-size'
  | 'chart-title-font-size'
  | 'chart-title-font-weight'
  | 'chart-title-line-height'
  | 'chart-title-text'
  | 'chart-tooltip-font-size'
  | 'chart-tooltip-gap'
  | 'chart-tooltip-label-text'
  | 'chart-tooltip-line-height'
  | 'chart-tooltip-padding'
  | 'chart-tooltip-padding-block'
  | 'chart-tooltip-title-font-weight'
  | 'chart-tooltip-title-text'
  | 'chart-tooltip-value-font-weight'
  | 'chart-tooltip-value-text'
  | 'chart-tooltip-width'
  | 'checkbox-bg'
  | 'checkbox-border'
  | 'checkbox-border-hover'
  | 'checkbox-border-width'
  | 'checkbox-group-gap'
  | 'checkbox-icon-size'
  | 'checkbox-radius'
  | 'checkbox-selected-bg'
  | 'checkbox-selected-border'
  | 'checkbox-selected-text'
  | 'checkbox-size'
  | 'chip-border-width'
  | 'chip-count-text'
  | 'chip-font-size'
  | 'chip-font-size-md'
  | 'chip-font-size-sm'
  | 'chip-font-weight'
  | 'chip-gap'
  | 'chip-gap-md'
  | 'chip-gap-sm'
  | 'chip-group-gap'
  | 'chip-height'
  | 'chip-height-md'
  | 'chip-height-sm'
  | 'chip-icon-size'
  | 'chip-icon-size-md'
  | 'chip-icon-size-sm'
  | 'chip-line-height'
  | 'chip-line-height-md'
  | 'chip-line-height-sm'
  | 'chip-outline-bg'
  | 'chip-outline-bg-hover'
  | 'chip-outline-border'
  | 'chip-outline-text'
  | 'chip-padding'
  | 'chip-padding-md'
  | 'chip-padding-sm'
  | 'chip-radius'
  | 'chip-selected-bg'
  | 'chip-selected-bg-hover'
  | 'chip-selected-border'
  | 'chip-selected-text'
  | 'chip-subtle-bg'
  | 'chip-subtle-bg-hover'
  | 'chip-subtle-border'
  | 'chip-subtle-text'
  | 'choice-card-bg'
  | 'choice-card-bg-hover'
  | 'choice-card-border'
  | 'choice-card-border-width'
  | 'choice-card-description-font-size'
  | 'choice-card-description-line-height'
  | 'choice-card-description-text'
  | 'choice-card-gap'
  | 'choice-card-padding'
  | 'choice-card-radius'
  | 'choice-card-selected-bg'
  | 'choice-card-selected-border'
  | 'choice-card-title-font-size'
  | 'choice-card-title-font-weight'
  | 'choice-card-title-icon-size'
  | 'choice-card-title-line-height'
  | 'choice-card-title-text'
  | 'code-block-bg'
  | 'code-block-border'
  | 'code-block-border-width'
  | 'code-block-font-size'
  | 'code-block-footer-font-size'
  | 'code-block-footer-line-height'
  | 'code-block-footer-text'
  | 'code-block-header-height'
  | 'code-block-line-height'
  | 'code-block-padding'
  | 'code-block-radius'
  | 'code-block-text'
  | 'code-block-title-font-size'
  | 'code-block-title-line-height'
  | 'code-block-title-text'
  | 'collapsible-trigger-font-size'
  | 'collapsible-trigger-font-weight'
  | 'collapsible-trigger-gap'
  | 'collapsible-trigger-line-height'
  | 'collapsible-trigger-radius'
  | 'color-picker-area-height'
  | 'color-picker-area-radius'
  | 'color-picker-gap'
  | 'color-picker-preset-border'
  | 'color-picker-preset-border-width'
  | 'color-picker-preset-gap'
  | 'color-picker-preset-radius'
  | 'color-picker-preset-selected-border'
  | 'color-picker-preset-size'
  | 'color-picker-slider-radius'
  | 'color-picker-slider-size'
  | 'color-picker-swatch-border'
  | 'color-picker-swatch-border-width'
  | 'color-picker-swatch-radius'
  | 'color-picker-swatch-size'
  | 'color-picker-thumb-border'
  | 'color-picker-thumb-border-width'
  | 'color-picker-thumb-shadow'
  | 'color-picker-thumb-size'
  | 'combobox-chip-bg'
  | 'combobox-chip-font-size'
  | 'combobox-chip-font-weight'
  | 'combobox-chip-line-height'
  | 'combobox-chip-padding'
  | 'combobox-chip-radius'
  | 'combobox-chip-text'
  | 'command-height'
  | 'command-input-height'
  | 'command-trigger-bg'
  | 'command-trigger-border'
  | 'command-trigger-border-hover'
  | 'command-trigger-border-width'
  | 'command-trigger-font-size'
  | 'command-trigger-gap'
  | 'command-trigger-height'
  | 'command-trigger-icon-size'
  | 'command-trigger-line-height'
  | 'command-trigger-padding'
  | 'command-trigger-radius'
  | 'command-trigger-shadow'
  | 'command-trigger-text'
  | 'command-trigger-text-hover'
  | 'command-trigger-width'
  | 'command-width'
  | 'contents-gap'
  | 'contents-link-border'
  | 'contents-link-border-width'
  | 'contents-link-font-size'
  | 'contents-link-line-height'
  | 'contents-link-padding'
  | 'contents-link-padding-block'
  | 'contents-link-selected-border'
  | 'contents-link-selected-text'
  | 'contents-link-text'
  | 'contents-link-text-hover'
  | 'contents-title-font-size'
  | 'contents-title-font-weight'
  | 'contents-title-line-height'
  | 'contents-title-text'
  | 'data-list-font-size'
  | 'data-list-font-size-lg'
  | 'data-list-font-size-md'
  | 'data-list-font-size-sm'
  | 'data-list-gap'
  | 'data-list-gap-lg'
  | 'data-list-gap-md'
  | 'data-list-gap-sm'
  | 'data-list-item-gap'
  | 'data-list-item-gap-lg'
  | 'data-list-item-gap-md'
  | 'data-list-item-gap-sm'
  | 'data-list-item-label-font-weight'
  | 'data-list-item-label-text'
  | 'data-list-item-value-font-weight'
  | 'data-list-item-value-text'
  | 'data-list-line-height'
  | 'data-list-line-height-lg'
  | 'data-list-line-height-md'
  | 'data-list-line-height-sm'
  | 'date-input-segment-height'
  | 'date-input-segment-radius'
  | 'date-input-segment-selected-bg'
  | 'date-input-segment-selected-text'
  | 'date-input-separator-text'
  | 'date-picker-draft-font-size'
  | 'date-picker-draft-line-height'
  | 'date-picker-draft-text'
  | 'date-picker-footer-gap'
  | 'date-picker-footer-padding'
  | 'date-picker-footer-padding-block'
  | 'diagram-edge-border'
  | 'diagram-edge-strong-width'
  | 'diagram-edge-width'
  | 'diagram-grid-border'
  | 'diagram-grid-gap'
  | 'diagram-lasso-bg'
  | 'diagram-lasso-border'
  | 'diagram-minimap-bg'
  | 'diagram-minimap-border'
  | 'diagram-minimap-border-width'
  | 'diagram-minimap-height'
  | 'diagram-minimap-node-bg'
  | 'diagram-minimap-node-selected-bg'
  | 'diagram-minimap-radius'
  | 'diagram-minimap-shadow'
  | 'diagram-minimap-view-bg'
  | 'diagram-minimap-view-border'
  | 'diagram-minimap-width'
  | 'diagram-node-radius'
  | 'diagram-port-bg'
  | 'diagram-port-border'
  | 'diagram-port-border-width'
  | 'diagram-port-selected-bg'
  | 'diagram-port-selected-border'
  | 'diagram-port-size'
  | 'diagram-wire-border'
  | 'dialog-bg'
  | 'dialog-border'
  | 'dialog-border-width'
  | 'dialog-description-font-size'
  | 'dialog-description-line-height'
  | 'dialog-description-text'
  | 'dialog-gap'
  | 'dialog-padding'
  | 'dialog-radius'
  | 'dialog-shadow'
  | 'dialog-text'
  | 'dialog-title-font-size'
  | 'dialog-title-font-weight'
  | 'dialog-title-line-height'
  | 'dialog-title-text'
  | 'dialog-width'
  | 'dialog-width-2xl'
  | 'dialog-width-lg'
  | 'dialog-width-md'
  | 'dialog-width-sm'
  | 'dialog-width-xl'
  | 'drawer-bg'
  | 'drawer-description-font-size'
  | 'drawer-description-line-height'
  | 'drawer-description-text'
  | 'drawer-gap'
  | 'drawer-padding'
  | 'drawer-radius'
  | 'drawer-shadow'
  | 'drawer-text'
  | 'drawer-title-font-size'
  | 'drawer-title-font-weight'
  | 'drawer-title-line-height'
  | 'drawer-title-text'
  | 'drawer-width'
  | 'empty-bg'
  | 'empty-border'
  | 'empty-border-width'
  | 'empty-code-font-size'
  | 'empty-code-line-height'
  | 'empty-code-text'
  | 'empty-description-font-size'
  | 'empty-description-line-height'
  | 'empty-description-text'
  | 'empty-gap'
  | 'empty-padding'
  | 'empty-radius'
  | 'empty-title-font-size'
  | 'empty-title-font-weight'
  | 'empty-title-line-height'
  | 'empty-title-text'
  | 'field-content-gap'
  | 'field-description-font-size'
  | 'field-description-line-height'
  | 'field-description-text'
  | 'field-error-font-size'
  | 'field-error-line-height'
  | 'field-error-text'
  | 'field-gap'
  | 'field-group-gap'
  | 'field-label-font-size'
  | 'field-label-font-weight'
  | 'field-label-line-height'
  | 'field-label-text'
  | 'fieldset-gap'
  | 'fieldset-legend-font-size'
  | 'fieldset-legend-font-weight'
  | 'fieldset-legend-line-height'
  | 'fieldset-legend-text'
  | 'file-dropzone-action-font-weight'
  | 'file-dropzone-action-text'
  | 'file-dropzone-bg'
  | 'file-dropzone-bg-hover'
  | 'file-dropzone-border'
  | 'file-dropzone-border-hover'
  | 'file-dropzone-border-width'
  | 'file-dropzone-dragging-bg'
  | 'file-dropzone-dragging-border'
  | 'file-dropzone-gap'
  | 'file-dropzone-hint-font-size'
  | 'file-dropzone-hint-line-height'
  | 'file-dropzone-hint-text'
  | 'file-dropzone-icon'
  | 'file-dropzone-icon-size'
  | 'file-dropzone-padding'
  | 'file-dropzone-radius'
  | 'file-dropzone-title-font-size'
  | 'file-dropzone-title-line-height'
  | 'file-dropzone-title-text'
  | 'flag-border'
  | 'flag-border-width'
  | 'flag-height'
  | 'flag-radius'
  | 'form-gap'
  | 'hover-card-width'
  | 'icon-tile-border-width'
  | 'icon-tile-icon-size'
  | 'icon-tile-icon-size-lg'
  | 'icon-tile-icon-size-md'
  | 'icon-tile-icon-size-sm'
  | 'icon-tile-icon-size-xl'
  | 'icon-tile-icon-size-xs'
  | 'icon-tile-outline-bg'
  | 'icon-tile-outline-border'
  | 'icon-tile-outline-text'
  | 'icon-tile-radius'
  | 'icon-tile-size'
  | 'icon-tile-size-lg'
  | 'icon-tile-size-md'
  | 'icon-tile-size-sm'
  | 'icon-tile-size-xl'
  | 'icon-tile-size-xs'
  | 'icon-tile-soft-bg'
  | 'icon-tile-soft-text'
  | 'icon-tile-solid-bg'
  | 'icon-tile-solid-text'
  | 'image-cropper-bg'
  | 'image-cropper-gap'
  | 'image-cropper-grid-border'
  | 'image-cropper-handle-bg'
  | 'image-cropper-handle-shadow'
  | 'image-cropper-overlay-bg'
  | 'image-cropper-padding'
  | 'image-cropper-radius'
  | 'image-cropper-selection-border'
  | 'image-cropper-selection-border-width'
  | 'image-viewer-arrow-radius'
  | 'image-viewer-bg'
  | 'image-viewer-caption-font-size'
  | 'image-viewer-caption-line-height'
  | 'image-viewer-caption-text'
  | 'image-viewer-counter-font-size'
  | 'image-viewer-counter-line-height'
  | 'image-viewer-counter-text'
  | 'image-viewer-text'
  | 'image-viewer-thumbnail-bg'
  | 'image-viewer-thumbnail-radius'
  | 'input-bg'
  | 'input-border'
  | 'input-border-hover'
  | 'input-border-width'
  | 'input-font-size'
  | 'input-height'
  | 'input-height-lg'
  | 'input-height-md'
  | 'input-height-sm'
  | 'input-height-xl'
  | 'input-line-height'
  | 'input-padding'
  | 'input-placeholder'
  | 'input-radius'
  | 'input-text'
  | 'kbd-bg'
  | 'kbd-border'
  | 'kbd-border-width'
  | 'kbd-font-size'
  | 'kbd-font-weight'
  | 'kbd-group-gap'
  | 'kbd-height'
  | 'kbd-line-height'
  | 'kbd-padding'
  | 'kbd-radius'
  | 'kbd-text'
  | 'menu-width'
  | 'menubar-bg'
  | 'menubar-border'
  | 'menubar-border-width'
  | 'menubar-gap'
  | 'menubar-padding'
  | 'menubar-radius'
  | 'message-bubble-font-size'
  | 'message-bubble-font-size-md'
  | 'message-bubble-font-size-sm'
  | 'message-bubble-line-height'
  | 'message-bubble-line-height-md'
  | 'message-bubble-line-height-sm'
  | 'message-bubble-muted-font-size'
  | 'message-bubble-muted-line-height'
  | 'message-bubble-muted-text'
  | 'message-bubble-neutral-bg'
  | 'message-bubble-neutral-text'
  | 'message-bubble-padding'
  | 'message-bubble-primary-bg'
  | 'message-bubble-primary-text'
  | 'message-bubble-radius'
  | 'message-footer-font-size'
  | 'message-footer-line-height'
  | 'message-footer-text'
  | 'message-gap'
  | 'message-header-font-size'
  | 'message-header-font-weight'
  | 'message-header-line-height'
  | 'message-header-text'
  | 'message-width'
  | 'meter-gap'
  | 'meter-indicator-bg'
  | 'meter-label-font-size'
  | 'meter-label-font-weight'
  | 'meter-label-line-height'
  | 'meter-label-text'
  | 'meter-track-bg'
  | 'meter-track-radius'
  | 'meter-track-size'
  | 'meter-value-font-size'
  | 'meter-value-line-height'
  | 'meter-value-text'
  | 'navigation-menu-bar-font-size'
  | 'navigation-menu-bar-font-weight'
  | 'navigation-menu-bar-line-height'
  | 'navigation-menu-bar-padding'
  | 'navigation-menu-bar-selected-border'
  | 'navigation-menu-bar-selected-border-width'
  | 'navigation-menu-bar-selected-text'
  | 'navigation-menu-bar-text'
  | 'navigation-menu-bar-text-hover'
  | 'navigation-menu-gap'
  | 'navigation-menu-item-bg-hover'
  | 'navigation-menu-item-bg-pressed'
  | 'navigation-menu-item-font-size'
  | 'navigation-menu-item-font-weight'
  | 'navigation-menu-item-gap'
  | 'navigation-menu-item-height'
  | 'navigation-menu-item-icon'
  | 'navigation-menu-item-icon-size'
  | 'navigation-menu-item-line-height'
  | 'navigation-menu-item-padding'
  | 'navigation-menu-item-padding-block'
  | 'navigation-menu-item-radius'
  | 'navigation-menu-item-selected-bg'
  | 'navigation-menu-item-selected-font-weight'
  | 'navigation-menu-item-selected-text'
  | 'navigation-menu-item-text'
  | 'otp-input-gap'
  | 'otp-input-separator-text'
  | 'otp-input-slot-font-size'
  | 'otp-input-slot-font-weight'
  | 'otp-input-slot-line-height'
  | 'otp-input-slot-radius'
  | 'otp-input-slot-size'
  | 'pagination-ellipsis-text'
  | 'pagination-gap'
  | 'pagination-height'
  | 'pagination-icon-size'
  | 'pagination-link-bg-hover'
  | 'pagination-link-font-size'
  | 'pagination-link-line-height'
  | 'pagination-link-padding'
  | 'pagination-link-selected-bg'
  | 'pagination-link-selected-font-weight'
  | 'pagination-link-selected-text'
  | 'pagination-link-text'
  | 'pagination-link-width'
  | 'pagination-radius'
  | 'pagination-step-bg'
  | 'pagination-step-bg-hover'
  | 'pagination-step-bg-pressed'
  | 'pagination-step-border'
  | 'pagination-step-border-width'
  | 'pagination-step-font-size'
  | 'pagination-step-font-weight'
  | 'pagination-step-line-height'
  | 'pagination-step-padding'
  | 'pagination-step-text'
  | 'popover-description-font-size'
  | 'popover-description-line-height'
  | 'popover-description-text'
  | 'popover-gap'
  | 'popover-padding'
  | 'popover-title-font-size'
  | 'popover-title-font-weight'
  | 'popover-title-line-height'
  | 'popover-title-text'
  | 'popup-bg'
  | 'popup-border'
  | 'popup-border-width'
  | 'popup-height'
  | 'popup-item-bg-hover'
  | 'popup-item-bg-pressed'
  | 'popup-item-font-size'
  | 'popup-item-gap'
  | 'popup-item-height'
  | 'popup-item-icon'
  | 'popup-item-icon-hover'
  | 'popup-item-icon-size'
  | 'popup-item-line-height'
  | 'popup-item-padding'
  | 'popup-item-radius'
  | 'popup-item-selected-bg'
  | 'popup-item-selected-font-weight'
  | 'popup-item-selected-icon'
  | 'popup-item-selected-text'
  | 'popup-item-text'
  | 'popup-item-text-hover'
  | 'popup-label-font-size'
  | 'popup-label-font-weight'
  | 'popup-label-line-height'
  | 'popup-label-text'
  | 'popup-padding'
  | 'popup-radius'
  | 'popup-separator-border'
  | 'popup-shadow'
  | 'popup-text'
  | 'progress-gap'
  | 'progress-indicator-bg'
  | 'progress-label-font-size'
  | 'progress-label-font-weight'
  | 'progress-label-line-height'
  | 'progress-label-text'
  | 'progress-ring-indicator-bg'
  | 'progress-ring-mark-bg'
  | 'progress-ring-size'
  | 'progress-ring-size-lg'
  | 'progress-ring-size-md'
  | 'progress-ring-size-sm'
  | 'progress-ring-track-bg'
  | 'progress-track-bg'
  | 'progress-track-radius'
  | 'progress-track-size'
  | 'progress-value-font-size'
  | 'progress-value-line-height'
  | 'progress-value-text'
  | 'radio-bg'
  | 'radio-border'
  | 'radio-border-hover'
  | 'radio-border-width'
  | 'radio-group-gap'
  | 'radio-indicator-size'
  | 'radio-selected-bg'
  | 'radio-selected-border'
  | 'radio-selected-text'
  | 'radio-size'
  | 'radio-tile-bg'
  | 'radio-tile-bg-hover'
  | 'radio-tile-border'
  | 'radio-tile-border-hover'
  | 'radio-tile-icon-size'
  | 'radio-tile-radius'
  | 'radio-tile-selected-bg'
  | 'radio-tile-selected-border'
  | 'radio-tile-selected-text'
  | 'radio-tile-size'
  | 'radio-tile-text'
  | 'row-bg-hover'
  | 'row-font-size'
  | 'row-gap'
  | 'row-line-height'
  | 'row-list-border'
  | 'row-list-border-width'
  | 'row-meta-font-size'
  | 'row-meta-line-height'
  | 'row-meta-text'
  | 'row-padding'
  | 'row-padding-block'
  | 'row-radius'
  | 'row-text'
  | 'row-title-font-size'
  | 'row-title-font-weight'
  | 'row-title-line-height'
  | 'row-title-text'
  | 'scroll-area-button-bg'
  | 'scroll-area-button-bg-hover'
  | 'scroll-area-button-border'
  | 'scroll-area-button-border-width'
  | 'scroll-area-button-icon-size'
  | 'scroll-area-button-radius'
  | 'scroll-area-button-shadow'
  | 'scroll-area-button-size'
  | 'scroll-area-button-text'
  | 'scroll-area-scrollbar-size'
  | 'scroll-area-thumb-bg'
  | 'scroll-area-thumb-radius'
  | 'scroll-fade-end-size'
  | 'scroll-fade-size'
  | 'scroll-fade-start-size'
  | 'segmented-control-bg'
  | 'segmented-control-gap'
  | 'segmented-control-item-font-size'
  | 'segmented-control-item-font-size-lg'
  | 'segmented-control-item-font-size-md'
  | 'segmented-control-item-font-size-sm'
  | 'segmented-control-item-font-weight'
  | 'segmented-control-item-gap'
  | 'segmented-control-item-gap-lg'
  | 'segmented-control-item-gap-md'
  | 'segmented-control-item-gap-sm'
  | 'segmented-control-item-height'
  | 'segmented-control-item-height-lg'
  | 'segmented-control-item-height-md'
  | 'segmented-control-item-height-sm'
  | 'segmented-control-item-icon-size'
  | 'segmented-control-item-icon-size-lg'
  | 'segmented-control-item-icon-size-md'
  | 'segmented-control-item-icon-size-sm'
  | 'segmented-control-item-line-height'
  | 'segmented-control-item-line-height-lg'
  | 'segmented-control-item-line-height-md'
  | 'segmented-control-item-line-height-sm'
  | 'segmented-control-item-padding'
  | 'segmented-control-item-padding-lg'
  | 'segmented-control-item-padding-md'
  | 'segmented-control-item-padding-sm'
  | 'segmented-control-item-radius'
  | 'segmented-control-item-selected-bg'
  | 'segmented-control-item-selected-shadow'
  | 'segmented-control-item-selected-text'
  | 'segmented-control-item-text'
  | 'segmented-control-item-text-hover'
  | 'segmented-control-padding'
  | 'segmented-control-radius'
  | 'separator-border'
  | 'separator-border-width'
  | 'sheet-padding'
  | 'sheet-radius'
  | 'sheet-shadow'
  | 'sidebar-badge-bg'
  | 'sidebar-badge-radius'
  | 'sidebar-badge-text'
  | 'sidebar-bg'
  | 'sidebar-border'
  | 'sidebar-border-width'
  | 'sidebar-footer-text'
  | 'sidebar-gap'
  | 'sidebar-inset-bg'
  | 'sidebar-inset-border'
  | 'sidebar-inset-radius'
  | 'sidebar-inset-shadow'
  | 'sidebar-item-bg-hover'
  | 'sidebar-item-bg-pressed'
  | 'sidebar-item-font-size'
  | 'sidebar-item-font-weight'
  | 'sidebar-item-gap'
  | 'sidebar-item-height'
  | 'sidebar-item-icon'
  | 'sidebar-item-icon-hover'
  | 'sidebar-item-icon-size'
  | 'sidebar-item-line-height'
  | 'sidebar-item-radius'
  | 'sidebar-item-selected-bg'
  | 'sidebar-item-selected-font-weight'
  | 'sidebar-item-selected-icon'
  | 'sidebar-item-selected-text'
  | 'sidebar-item-text'
  | 'sidebar-item-text-hover'
  | 'sidebar-label-font-size'
  | 'sidebar-label-font-weight'
  | 'sidebar-label-line-height'
  | 'sidebar-label-text'
  | 'sidebar-menu-gap'
  | 'sidebar-padding'
  | 'sidebar-radius'
  | 'sidebar-separator-border'
  | 'sidebar-shadow'
  | 'sidebar-sub-item-font-size'
  | 'sidebar-sub-item-height'
  | 'sidebar-sub-item-line-height'
  | 'sidebar-sub-item-padding'
  | 'sidebar-sub-item-text'
  | 'sidebar-text'
  | 'skeleton-bg'
  | 'skeleton-radius'
  | 'skip-nav-bg'
  | 'skip-nav-font-size'
  | 'skip-nav-font-weight'
  | 'skip-nav-line-height'
  | 'skip-nav-padding'
  | 'skip-nav-radius'
  | 'skip-nav-shadow'
  | 'skip-nav-text'
  | 'slider-gap'
  | 'slider-indicator-bg'
  | 'slider-thumb-bg'
  | 'slider-thumb-border'
  | 'slider-thumb-border-width'
  | 'slider-thumb-radius'
  | 'slider-thumb-shadow'
  | 'slider-thumb-size'
  | 'slider-track-bg'
  | 'slider-track-radius'
  | 'slider-track-size'
  | 'slider-value-font-size'
  | 'slider-value-line-height'
  | 'slider-value-text'
  | 'sortable-handle-icon-size'
  | 'sortable-handle-radius'
  | 'sortable-handle-text'
  | 'sortable-handle-text-hover'
  | 'sortable-item-radius'
  | 'sortable-item-shadow'
  | 'spinner-size'
  | 'status-font-size'
  | 'status-font-size-lg'
  | 'status-font-size-md'
  | 'status-font-size-sm'
  | 'status-gap'
  | 'status-gap-lg'
  | 'status-gap-md'
  | 'status-gap-sm'
  | 'status-indicator-bg'
  | 'status-indicator-radius'
  | 'status-indicator-size'
  | 'status-indicator-size-lg'
  | 'status-indicator-size-md'
  | 'status-indicator-size-sm'
  | 'status-line-height'
  | 'status-line-height-lg'
  | 'status-line-height-md'
  | 'status-line-height-sm'
  | 'status-text'
  | 'stepper-description-font-size'
  | 'stepper-description-line-height'
  | 'stepper-description-text'
  | 'stepper-gap'
  | 'stepper-indicator-bg'
  | 'stepper-indicator-bg-hover'
  | 'stepper-indicator-border'
  | 'stepper-indicator-border-width'
  | 'stepper-indicator-complete-bg'
  | 'stepper-indicator-complete-border'
  | 'stepper-indicator-complete-text'
  | 'stepper-indicator-font-size'
  | 'stepper-indicator-font-weight'
  | 'stepper-indicator-icon-size'
  | 'stepper-indicator-line-height'
  | 'stepper-indicator-radius'
  | 'stepper-indicator-selected-bg'
  | 'stepper-indicator-selected-border'
  | 'stepper-indicator-selected-text'
  | 'stepper-indicator-size'
  | 'stepper-indicator-text'
  | 'stepper-separator-bg'
  | 'stepper-separator-complete-bg'
  | 'stepper-separator-size'
  | 'stepper-title-font-size'
  | 'stepper-title-font-weight'
  | 'stepper-title-line-height'
  | 'stepper-title-selected-text'
  | 'stepper-title-text'
  | 'switch-bg'
  | 'switch-height'
  | 'switch-padding'
  | 'switch-radius'
  | 'switch-selected-bg'
  | 'switch-thumb-bg'
  | 'switch-thumb-radius'
  | 'switch-thumb-shadow'
  | 'switch-thumb-size'
  | 'switch-width'
  | 'table-bg'
  | 'table-border'
  | 'table-border-width'
  | 'table-card-padding'
  | 'table-cell-padding'
  | 'table-cell-padding-block'
  | 'table-cell-padding-block-md'
  | 'table-cell-padding-block-sm'
  | 'table-cell-text'
  | 'table-fact-font-size'
  | 'table-fact-line-height'
  | 'table-fact-text'
  | 'table-font-size'
  | 'table-font-size-md'
  | 'table-font-size-sm'
  | 'table-footer-bg'
  | 'table-footer-font-weight'
  | 'table-frame-footer-font-size'
  | 'table-frame-footer-height'
  | 'table-frame-footer-line-height'
  | 'table-frame-footer-text'
  | 'table-head-bg'
  | 'table-head-border'
  | 'table-head-font-size'
  | 'table-head-font-weight'
  | 'table-head-height'
  | 'table-head-height-md'
  | 'table-head-height-sm'
  | 'table-head-line-height'
  | 'table-head-text'
  | 'table-line-height'
  | 'table-line-height-md'
  | 'table-line-height-sm'
  | 'table-meta-font-size'
  | 'table-meta-line-height'
  | 'table-meta-text'
  | 'table-name-font-weight'
  | 'table-name-text'
  | 'table-padding'
  | 'table-radius'
  | 'table-row-bg-hover'
  | 'table-row-border'
  | 'table-row-border-width'
  | 'table-row-height'
  | 'table-row-height-md'
  | 'table-row-height-sm'
  | 'table-row-selected-bg'
  | 'table-row-selected-bg-hover'
  | 'table-shadow'
  | 'tabs-border'
  | 'tabs-border-width'
  | 'tabs-gap'
  | 'tabs-indicator-bg'
  | 'tabs-indicator-size'
  | 'tabs-list-gap'
  | 'tabs-tab-count-text'
  | 'tabs-tab-font-size'
  | 'tabs-tab-font-size-md'
  | 'tabs-tab-font-size-sm'
  | 'tabs-tab-font-weight'
  | 'tabs-tab-gap'
  | 'tabs-tab-gap-md'
  | 'tabs-tab-gap-sm'
  | 'tabs-tab-height'
  | 'tabs-tab-height-md'
  | 'tabs-tab-height-sm'
  | 'tabs-tab-icon-size'
  | 'tabs-tab-icon-size-md'
  | 'tabs-tab-icon-size-sm'
  | 'tabs-tab-line-height'
  | 'tabs-tab-line-height-md'
  | 'tabs-tab-line-height-sm'
  | 'tabs-tab-padding'
  | 'tabs-tab-padding-md'
  | 'tabs-tab-padding-sm'
  | 'tabs-tab-selected-text'
  | 'tabs-tab-text'
  | 'tabs-tab-text-hover'
  | 'text-link-font-weight'
  | 'text-link-radius'
  | 'text-link-text'
  | 'text-link-text-hover'
  | 'textarea-height'
  | 'textarea-padding-block'
  | 'toast-action-bg'
  | 'toast-action-bg-hover'
  | 'toast-action-bg-pressed'
  | 'toast-action-font-size'
  | 'toast-action-font-weight'
  | 'toast-action-height'
  | 'toast-action-line-height'
  | 'toast-action-padding'
  | 'toast-action-radius'
  | 'toast-action-text'
  | 'toast-bg'
  | 'toast-border'
  | 'toast-border-width'
  | 'toast-close-bg-hover'
  | 'toast-close-bg-pressed'
  | 'toast-close-radius'
  | 'toast-close-text'
  | 'toast-close-text-hover'
  | 'toast-description-font-size'
  | 'toast-description-line-height'
  | 'toast-description-text'
  | 'toast-gap'
  | 'toast-icon-size'
  | 'toast-padding'
  | 'toast-radius'
  | 'toast-region-gap'
  | 'toast-shadow'
  | 'toast-text'
  | 'toast-title-font-size'
  | 'toast-title-font-weight'
  | 'toast-title-line-height'
  | 'toast-title-text'
  | 'toast-width'
  | 'toggle-bg'
  | 'toggle-bg-hover'
  | 'toggle-bg-pressed'
  | 'toggle-font-size'
  | 'toggle-font-weight'
  | 'toggle-gap'
  | 'toggle-group-gap'
  | 'toggle-height'
  | 'toggle-icon-size'
  | 'toggle-line-height'
  | 'toggle-padding'
  | 'toggle-radius'
  | 'toggle-segmented-font-size'
  | 'toggle-segmented-height'
  | 'toggle-segmented-line-height'
  | 'toggle-segmented-padding'
  | 'toggle-selected-bg'
  | 'toggle-selected-bg-hover'
  | 'toggle-selected-bg-pressed'
  | 'toggle-selected-text'
  | 'toggle-text'
  | 'toggle-text-hover'
  | 'toolbar-bg'
  | 'toolbar-border'
  | 'toolbar-border-width'
  | 'toolbar-gap'
  | 'toolbar-item-bg-hover'
  | 'toolbar-item-bg-pressed'
  | 'toolbar-item-font-size'
  | 'toolbar-item-font-weight'
  | 'toolbar-item-gap'
  | 'toolbar-item-height'
  | 'toolbar-item-icon-size'
  | 'toolbar-item-line-height'
  | 'toolbar-item-padding'
  | 'toolbar-item-radius'
  | 'toolbar-item-selected-bg'
  | 'toolbar-item-selected-bg-hover'
  | 'toolbar-item-selected-bg-pressed'
  | 'toolbar-item-selected-text'
  | 'toolbar-item-text'
  | 'toolbar-link-text'
  | 'toolbar-link-text-hover'
  | 'toolbar-padding'
  | 'toolbar-radius'
  | 'toolbar-separator-border'
  | 'toolbar-shadow'
  | 'tooltip-bg'
  | 'tooltip-font-size'
  | 'tooltip-font-weight'
  | 'tooltip-line-height'
  | 'tooltip-padding'
  | 'tooltip-radius'
  | 'tooltip-shadow'
  | 'tooltip-text'
  | 'tooltip-width'
  | 'tour-width'
  | 'tree-font-size'
  | 'tree-group-padding'
  | 'tree-item-bg-hover'
  | 'tree-item-gap'
  | 'tree-item-height'
  | 'tree-item-icon'
  | 'tree-item-icon-size'
  | 'tree-item-padding'
  | 'tree-item-radius'
  | 'tree-item-selected-bg'
  | 'tree-item-selected-font-weight'
  | 'tree-line-height'
  | 'tree-text';
