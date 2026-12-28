'use client';

import { mergeProps } from '@ui-sdk/react/primitive';
import * as Headless from '@ui-sdk/react/stepper';
import { useEffect, useState } from 'react';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';

import { followSteps } from './stepper-focus.js';

export { createStepperController } from '@ui-sdk/react/stepper';
export type {
  StepperController,
  StepperOrientation,
  StepperStatus,
  StepperValueChangeReason,
} from '@ui-sdk/react/stepper';

export type StepperProps<Value extends string = string> = Loose<
  ComponentProps<typeof Headless.Stepper<Value>>
>;

/**
 * Give it an `aria-label` naming the task.
 *
 * A task taken a step at a time, on ui-sdk: a list of the steps, the current one's panel, Back and
 * Next. `value` and `onValueChange` control it, `defaultValue` says where it starts.
 *
 * ```tsx
 * <Stepper aria-label="Checkout" defaultValue="address">
 *   <StepperList>
 *     {steps.map((step) => (
 *       <StepperItem key={step.value} value={step.value}>
 *         <StepperTrigger />
 *         <StepperTitle>{step.title}</StepperTitle>
 *         <StepperDescription>{step.description}</StepperDescription>
 *         <StepperSeparator />
 *       </StepperItem>
 *     ))}
 *   </StepperList>
 *   {steps.map((step) => (
 *     <StepperPanel key={step.value} value={step.value}>…</StepperPanel>
 *   ))}
 *   <StepperPrevious />
 *   <StepperNext />
 * </Stepper>
 * ```
 *
 * Steps are taken in order: back to any, forward to the next one or past those marked `completed`.
 * `linear={false}` opens them all. `details.cancel()` in `onValueChange` keeps a person on a step
 * that isn't valid yet; `details.reason` says what asked (`next-press`, `item-press` …).
 *
 * Back and Next go after the list: on the server a part before it doesn't know the steps yet.
 *
 * On a page the server renders, name the first step too, in `defaultValue` or `value`: ui-sdk forgets
 * the steps when React pauses while it hydrates them (vercel-labs/ui#2419, 0.1.0-beta.26), and
 * without a value the current panel would then be rendered again. With one, only a warning is left
 * in `next dev`, and the steps are right once mounted. For the same reason draw a step's status in
 * CSS, not in children that differ by it.
 *
 * When a step takes away what had the focus (the field Enter was pressed in, a Next that isn't on
 * the last step), its panel takes it, and a screen reader says the step's title. A field of the
 * step with `autoFocus` takes it instead; focus put elsewhere stays there.
 *
 * Its look is CSS (stepper.css), by ui-sdk's slots and states.
 */
export function Stepper<Value extends string = string>(props: StepperProps<Value>) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);

  useEffect(() => (root ? followSteps(root) : undefined), [root]);

  return <Headless.Stepper<Value> {...mergeProps({ ref: setRoot }, defined(props))} />;
}

/** The steps, an ordered list. */
export function StepperList(props: Loose<ComponentProps<typeof Headless.StepperList>>) {
  return <Headless.StepperList {...defined(props)} />;
}

type HeadlessItemProps = ComponentProps<typeof Headless.StepperItem>;

export type StepperItemProps = Loose<Omit<HeadlessItemProps, 'value'>> &
  Pick<HeadlessItemProps, 'value'>;

/** A step: `disabled` keeps it out of reach, `completed` marks one ahead as done. */
export function StepperItem({ value, ...props }: StepperItemProps) {
  return <Headless.StepperItem {...defined(props)} value={value} />;
}

/** The step's button, named by its title; without children it holds a StepperIndicator. */
export function StepperTrigger({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.StepperTrigger>>) {
  return (
    <Headless.StepperTrigger {...defined(props)}>
      {children ?? <StepperIndicator />}
    </Headless.StepperTrigger>
  );
}

/**
 * The step's mark: its number, counted by the CSS, and a check once it is done. Children, an icon
 * of the step's own, take the place of both.
 */
export function StepperIndicator({
  children,
  ...props
}: Loose<ComponentProps<typeof Headless.StepperIndicator>>) {
  return (
    <Headless.StepperIndicator {...defined(props)}>
      {children ?? (
        <>
          <span data-slot="stepper-indicator-number" />
          <span data-slot="stepper-indicator-icon" aria-hidden />
        </>
      )}
    </Headless.StepperIndicator>
  );
}

/** What the step is called; it names the step's button and its panel. */
export function StepperTitle(props: Loose<ComponentProps<typeof Headless.StepperTitle>>) {
  return <Headless.StepperTitle {...defined(props)} />;
}

/** A few words more, read after the title. In the theme a phone's row of steps leaves it out. */
export function StepperDescription(
  props: Loose<ComponentProps<typeof Headless.StepperDescription>>,
) {
  return <Headless.StepperDescription {...defined(props)} />;
}

/** The line to the next step. Every step may have one: the theme draws none after the last. */
export function StepperSeparator(props: Loose<ComponentProps<typeof Headless.StepperSeparator>>) {
  return <Headless.StepperSeparator {...defined(props)} />;
}

type HeadlessPanelProps = ComponentProps<typeof Headless.StepperPanel>;

export type StepperPanelProps = Loose<Omit<HeadlessPanelProps, 'value'>> &
  Pick<HeadlessPanelProps, 'value'>;

/**
 * The content of the step with its `value`; `keepMounted` keeps what was typed in it. It isn't a tab
 * stop, but takes the focus the last step took away with it (see Stepper).
 */
export function StepperPanel({ value, ...props }: StepperPanelProps) {
  return <Headless.StepperPanel tabIndex={-1} {...defined(props)} value={value} />;
}

/** The step before, "Back" by default; disabled on the first. */
export function StepperPrevious({
  children = 'Back',
  ...props
}: Loose<ComponentProps<typeof Headless.StepperPrevious>>) {
  return <Headless.StepperPrevious {...defined(props)}>{children}</Headless.StepperPrevious>;
}

/** The step after, "Next" by default; disabled on the last, where an app puts its own button. */
export function StepperNext({
  children = 'Next',
  ...props
}: Loose<ComponentProps<typeof Headless.StepperNext>>) {
  return <Headless.StepperNext {...defined(props)}>{children}</Headless.StepperNext>;
}
