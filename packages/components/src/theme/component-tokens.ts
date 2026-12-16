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
  { name: 'action-bar-padding', component: 'action-bar', defaults: ['var(--padding-surface-md)', 'var(--padding-surface-xs)'] },
  { name: 'action-bar-radius', component: 'action-bar', defaults: ['var(--radius-lg)'] },
  { name: 'alert-padding', component: 'alert', defaults: ['var(--padding-surface-sm)', 'var(--padding-surface-xs)'] },
  { name: 'alert-radius', component: 'alert', defaults: ['var(--radius-md)'] },
  { name: 'audio-player-padding', component: 'audio-player', defaults: ['0.5rem'] },
  { name: 'audio-player-radius', component: 'audio-player', defaults: ['var(--radius-xl)'] },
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
  { name: 'button-solid-bg', component: 'button-solid', defaults: ['var(--bg-neutral-subtle)', 'var(--bg-neutral-subtle-hover)', 'var(--bg-neutral-subtle-pressed)', 'var(--tone-bg)', 'var(--tone-bg-hover)', 'var(--tone-bg-pressed)'] },
  { name: 'button-solid-bg-hover', component: 'button-solid', defaults: ['var(--bg-neutral-subtle-hover)', 'var(--tone-bg-hover)'] },
  { name: 'button-solid-bg-pressed', component: 'button-solid', defaults: ['var(--bg-neutral-subtle-pressed)', 'var(--tone-bg-pressed)'] },
  { name: 'button-solid-text', component: 'button-solid', defaults: ['var(--text-neutral)', 'var(--tone-on)'] },
  { name: 'calendar-padding', component: 'calendar', defaults: ['var(--padding-surface-sm)'] },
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
  { name: 'carousel-gap', component: 'carousel', defaults: ['1rem'] },
  { name: 'carousel-radius', component: 'carousel', defaults: ['var(--radius-lg)'] },
  { name: 'chart-axis-y-width', component: 'chart-axis-y', defaults: ['min(9rem, 40%)', '2.25rem', 'min(9rem, 40cqw)'] },
  { name: 'chart-line-width', component: 'chart-line', defaults: ['2px'] },
  { name: 'checkbox-bg', component: 'checkbox', defaults: ['var(--surface)'] },
  { name: 'checkbox-border', component: 'checkbox', defaults: ['var(--border-control)'] },
  { name: 'checkbox-border-hover', component: 'checkbox', defaults: ['var(--border-control-hover)'] },
  { name: 'checkbox-border-width', component: 'checkbox', defaults: ['1px'] },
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
  { name: 'choice-card-padding', component: 'choice-card', defaults: ['var(--padding-surface-sm)'] },
  { name: 'choice-card-radius', component: 'choice-card', defaults: ['var(--radius-lg)'] },
  { name: 'code-block-radius', component: 'code-block', defaults: ['var(--radius-md)'] },
  { name: 'combobox-chip-bg', component: 'combobox-chip', defaults: ['var(--bg-neutral-subtle)'] },
  { name: 'combobox-chip-font-size', component: 'combobox-chip', defaults: ['var(--text-xs)'] },
  { name: 'combobox-chip-font-weight', component: 'combobox-chip', defaults: ['500'] },
  { name: 'combobox-chip-line-height', component: 'combobox-chip', defaults: ['var(--text-xs--line-height)'] },
  { name: 'combobox-chip-padding', component: 'combobox-chip', defaults: ['0.5rem'] },
  { name: 'combobox-chip-radius', component: 'combobox-chip', defaults: ['var(--radius-sm)'] },
  { name: 'combobox-chip-text', component: 'combobox-chip', defaults: ['var(--text-neutral)'] },
  { name: 'command-height', component: 'command', defaults: ['25rem'] },
  { name: 'command-input-height', component: 'command-input', defaults: ['var(--height-tap)'] },
  { name: 'command-width', component: 'command', defaults: ['40rem'] },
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
  { name: 'empty-padding', component: 'empty', defaults: ['var(--padding-surface-xl)', 'calc(2.5rem * var(--density))', 'var(--padding-surface-md)', 'calc(2rem * var(--density))', 'calc(4rem * var(--density))', 'var(--padding-surface-sm)'] },
  { name: 'empty-radius', component: 'empty', defaults: ['var(--radius-lg)'] },
  { name: 'file-dropzone-padding', component: 'file-dropzone', defaults: ['var(--padding-surface-md)', 'var(--padding-surface-xl)'] },
  { name: 'file-dropzone-radius', component: 'file-dropzone', defaults: ['var(--radius-lg)'] },
  { name: 'hover-card-width', component: 'hover-card', defaults: ['20rem'] },
  { name: 'icon-tile-radius', component: 'icon-tile', defaults: ['var(--radius-md)'] },
  { name: 'image-viewer-thumbnail-radius', component: 'image-viewer-thumbnail', defaults: ['var(--radius-md)'] },
  { name: 'input-bg', component: 'input', defaults: ['var(--surface)'] },
  { name: 'input-border', component: 'input', defaults: ['var(--border-control)'] },
  { name: 'input-border-hover', component: 'input', defaults: ['var(--border-control-hover)'] },
  { name: 'input-border-width', component: 'input', defaults: ['1px'] },
  { name: 'input-font-size', component: 'input', defaults: ['var(--text-md)'] },
  { name: 'input-height', component: 'input', defaults: ['var(--height-control-sm)', 'var(--height-control-md)', 'var(--height-control-lg)', 'var(--height-control-xl)'] },
  { name: 'input-height-lg', component: 'input', defaults: ['var(--height-control-lg)'] },
  { name: 'input-height-md', component: 'input', defaults: ['var(--height-control-md)'] },
  { name: 'input-height-sm', component: 'input', defaults: ['var(--height-control-sm)'] },
  { name: 'input-height-xl', component: 'input', defaults: ['var(--height-control-xl)'] },
  { name: 'input-line-height', component: 'input', defaults: ['var(--text-md--line-height)'] },
  { name: 'input-padding', component: 'input', defaults: ['0.625rem', '0.5rem', '0.75rem'] },
  { name: 'input-placeholder', component: 'input', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'input-radius', component: 'input', defaults: ['var(--radius-md)'] },
  { name: 'input-text', component: 'input', defaults: ['var(--text-neutral)'] },
  { name: 'menu-width', component: 'menu', defaults: ['12rem'] },
  { name: 'menubar-padding', component: 'menubar', defaults: ['var(--padding-surface-2xs)'] },
  { name: 'menubar-radius', component: 'menubar', defaults: ['var(--radius-lg)'] },
  { name: 'message-bubble-padding', component: 'message-bubble', defaults: ['calc(0.375rem * var(--density)) calc(0.75rem * var(--density))'] },
  { name: 'message-bubble-radius', component: 'message-bubble', defaults: ['var(--radius-lg)'] },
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
  { name: 'popup-item-gap', component: 'popup-item', defaults: ['1rem', '0.5rem', '0.75rem'] },
  { name: 'popup-item-height', component: 'popup-item', defaults: ['var(--height-control-lg)', 'var(--height-control-md)'] },
  { name: 'popup-item-icon', component: 'popup-item', defaults: ['var(--text-neutral-muted)', 'var(--text-neutral-subtle)'] },
  { name: 'popup-item-icon-hover', component: 'popup-item', defaults: ['var(--text-neutral-muted)', 'var(--text-neutral-subtle)'] },
  { name: 'popup-item-icon-size', component: 'popup-item', defaults: ['var(--size-icon-md)'] },
  { name: 'popup-item-line-height', component: 'popup-item', defaults: ['var(--text-md--line-height)'] },
  { name: 'popup-item-padding', component: 'popup-item', defaults: ['0.5rem'] },
  { name: 'popup-item-radius', component: 'popup-item', defaults: ['var(--radius-md)'] },
  { name: 'popup-item-selected-bg', component: 'popup-item-selected', defaults: ['var(--bg-neutral-subtle)', 'transparent'] },
  { name: 'popup-item-selected-font-weight', component: 'popup-item-selected', defaults: ['500'] },
  { name: 'popup-item-selected-icon', component: 'popup-item-selected', defaults: ['var(--text-neutral-subtle)'] },
  { name: 'popup-item-selected-text', component: 'popup-item-selected', defaults: ['var(--text-neutral)'] },
  { name: 'popup-item-text', component: 'popup-item', defaults: ['var(--text-neutral)'] },
  { name: 'popup-item-text-hover', component: 'popup-item', defaults: ['var(--text-neutral)'] },
  { name: 'popup-label-font-size', component: 'popup-label', defaults: ['var(--text-xs)'] },
  { name: 'popup-label-font-weight', component: 'popup-label', defaults: ['500'] },
  { name: 'popup-label-line-height', component: 'popup-label', defaults: ['var(--text-xs--line-height)'] },
  { name: 'popup-label-text', component: 'popup-label', defaults: ['var(--text-neutral-muted)', 'var(--text-neutral-subtle)'] },
  { name: 'popup-padding', component: 'popup', defaults: ['var(--padding-surface-2xs)', 'var(--padding-surface-xs)', 'var(--padding-surface-sm)', '0.5rem'] },
  { name: 'popup-radius', component: 'popup', defaults: ['var(--radius-lg)'] },
  { name: 'popup-separator-border', component: 'popup-separator', defaults: ['var(--border-neutral)'] },
  { name: 'popup-shadow', component: 'popup', defaults: ['var(--elevation-overlay)'] },
  { name: 'popup-text', component: 'popup', defaults: ['var(--text-neutral)'] },
  { name: 'radio-bg', component: 'radio', defaults: ['var(--surface)'] },
  { name: 'radio-border', component: 'radio', defaults: ['var(--border-control)'] },
  { name: 'radio-border-hover', component: 'radio', defaults: ['var(--border-control-hover)'] },
  { name: 'radio-border-width', component: 'radio', defaults: ['1px'] },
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
  { name: 'toast-padding', component: 'toast', defaults: ['calc(0.875rem * var(--density))'] },
  { name: 'toast-radius', component: 'toast', defaults: ['var(--radius-lg)'] },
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
];

/** The name of one of them: what `components` of `defineTheme` takes. */
export type ComponentTokenName =
  | 'action-bar-padding'
  | 'action-bar-radius'
  | 'alert-padding'
  | 'alert-radius'
  | 'audio-player-padding'
  | 'audio-player-radius'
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
  | 'calendar-padding'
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
  | 'carousel-gap'
  | 'carousel-radius'
  | 'chart-axis-y-width'
  | 'chart-line-width'
  | 'checkbox-bg'
  | 'checkbox-border'
  | 'checkbox-border-hover'
  | 'checkbox-border-width'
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
  | 'choice-card-padding'
  | 'choice-card-radius'
  | 'code-block-radius'
  | 'combobox-chip-bg'
  | 'combobox-chip-font-size'
  | 'combobox-chip-font-weight'
  | 'combobox-chip-line-height'
  | 'combobox-chip-padding'
  | 'combobox-chip-radius'
  | 'combobox-chip-text'
  | 'command-height'
  | 'command-input-height'
  | 'command-width'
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
  | 'empty-padding'
  | 'empty-radius'
  | 'file-dropzone-padding'
  | 'file-dropzone-radius'
  | 'hover-card-width'
  | 'icon-tile-radius'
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
  | 'menu-width'
  | 'menubar-padding'
  | 'menubar-radius'
  | 'message-bubble-padding'
  | 'message-bubble-radius'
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
  | 'radio-bg'
  | 'radio-border'
  | 'radio-border-hover'
  | 'radio-border-width'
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
  | 'toast-padding'
  | 'toast-radius'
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
  | 'tooltip-bg'
  | 'tooltip-font-size'
  | 'tooltip-font-weight'
  | 'tooltip-line-height'
  | 'tooltip-padding'
  | 'tooltip-radius'
  | 'tooltip-shadow'
  | 'tooltip-text'
  | 'tooltip-width'
  | 'tour-width';
