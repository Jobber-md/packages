import type { ComponentProps } from 'react';

import { cn } from '#/utils/cn.js';
import type { VariantProps } from '#/utils/tv.js';

import { alertStyles } from './alert.styles.js';

const styles = alertStyles();

export interface AlertProps extends ComponentProps<'div'>, VariantProps<typeof alertStyles> {}

/**
 * A message that stays on the page, part by part: a hint, a warning about what's on the
 * page, an error that keeps it from working. Not the result of an action that is over (a
 * toast) nor what stands in for content that isn't there (`Empty`). No hooks, so server
 * components render it. An icon is a direct child; actions go beside the text, or under it
 * inside AlertBody. Add `role="alert"` only to one that appears after an action: a screen
 * reader announces it, and one that is there from the start needs no announcing. One the
 * person may hide ends its actions with AlertClose (`alert-close.tsx`, a client part).
 *
 * ```tsx
 * <Alert tone="warning">
 *   <TriangleAlertIcon aria-hidden />
 *   <AlertBody>
 *     <AlertTitle>…</AlertTitle>
 *     <p>…</p>
 *   </AlertBody>
 *   <AlertActions><Button size="sm">…</Button></AlertActions>
 * </Alert>
 * ```
 */
export function Alert({ tone, className, ...props }: AlertProps) {
  return (
    <div data-slot="alert" className={cn(alertStyles({ tone }).root(), className)} {...props} />
  );
}

export function AlertBody({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-body" className={cn(styles.body(), className)} {...props} />;
}

export function AlertTitle({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="alert-title" className={cn(styles.title(), className)} {...props} />;
}

export function AlertActions({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-actions" className={cn(styles.actions(), className)} {...props} />;
}
