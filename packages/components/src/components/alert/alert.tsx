import type { ComponentProps } from 'react';

import { tones } from '#/styles/tone.js';
import type { Tone } from '#/styles/tone.js';

/** Each axis's values, for the playground's controls. */
export const alertVariants = { tone: tones } as const;

export interface AlertProps extends ComponentProps<'div'> {
  /** What it says, and its colours (its tone's tint and text): neutral by default. */
  tone?: Tone | undefined;
}

/**
 * A message that stays on the page, part by part: a hint, a warning about what's on the
 * page, an error that keeps it from working. Not the result of an action that is over (a
 * toast) nor what stands in for content that isn't there (`Empty`). No hooks, so server
 * components render it. An icon is a direct child; actions go beside the text, or under it
 * inside AlertBody. Add `role="alert"` only to one that appears after an action: a screen
 * reader announces it, and one that is there from the start needs no announcing. One the
 * person may hide ends its actions with AlertClose (`alert-close.tsx`, a client part). Its look is
 * CSS (alert.css), by `data-tone`; what a project may set is `--alert-padding` and `--alert-radius`.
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
export function Alert({ tone = 'neutral', ...props }: AlertProps) {
  return <div data-slot="alert" data-tone={tone} {...props} />;
}

export function AlertBody(props: ComponentProps<'div'>) {
  return <div data-slot="alert-body" {...props} />;
}

export function AlertTitle(props: ComponentProps<'p'>) {
  return <p data-slot="alert-title" {...props} />;
}

export function AlertActions(props: ComponentProps<'div'>) {
  return <div data-slot="alert-actions" {...props} />;
}
