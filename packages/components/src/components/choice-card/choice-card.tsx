'use client';

import * as Headless from '@ui-sdk/react/field';
import type { ComponentProps } from 'react';

import { withLook } from '#/sdk/look.js';
import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { withSlot } from '#/sdk/with-slot.js';
import type { Look } from '#/variants/variant-of.js';

type HeadlessFieldProps = ComponentProps<typeof Headless.Field>;

/**
 * An option as a card: a title, a line on what it means, an icon in the title. The control is
 * ui-sdk's own, our `Radio` (in a `RadioGroup`) or `Checkbox`, the card's first child; the
 * card is a ui-sdk field around it, so the title names the control and the description
 * describes it (`aria-labelledby`, `aria-describedby`), the arrow keys and the form's value
 * stay the group's. The control's hit area covers the card.
 *
 * ```tsx
 * <RadioGroup aria-labelledby="order-title" className="grid gap-2 sm:grid-cols-3">
 *   <ChoiceCard>
 *     <Radio value="free" />
 *     <ChoiceCardContent>
 *       <ChoiceCardTitle><ShuffleIcon aria-hidden />Any order</ChoiceCardTitle>
 *       <ChoiceCardDescription>Steps open all at once.</ChoiceCardDescription>
 *     </ChoiceCardContent>
 *   </ChoiceCard>
 * </RadioGroup>
 * ```
 *
 * The parts are ui-sdk's field's under slots of their own (`choice-card`, `choice-card-title`,
 * `choice-card-description`, and the content's `choice-card-content`), so a Field's look doesn't
 * reach them; theirs is the app's CSS.
 */
export function ChoiceCard({ render, ...props }: Loose<HeadlessFieldProps> & Look<'choice-card'>) {
  return (
    <Headless.Field
      {...defined(withLook('choice-card', props))}
      render={withSlot('choice-card', 'div', render)}
    />
  );
}

/** The title and the description, one under the other, beside the control. */
export function ChoiceCardContent(props: ComponentProps<'span'>) {
  return <span data-slot="choice-card-content" {...props} />;
}

type HeadlessFieldLabelProps = ComponentProps<typeof Headless.FieldLabel>;

/** Names the control; an icon before the text takes the title's size. */
export function ChoiceCardTitle({ render, ...props }: Loose<HeadlessFieldLabelProps>) {
  return (
    <Headless.FieldLabel
      {...defined(props)}
      render={withSlot('choice-card-title', 'label', render)}
    />
  );
}

type HeadlessFieldDescriptionProps = ComponentProps<typeof Headless.FieldDescription>;

export function ChoiceCardDescription({ render, ...props }: Loose<HeadlessFieldDescriptionProps>) {
  return (
    <Headless.FieldDescription
      {...defined(props)}
      render={withSlot('choice-card-description', 'p', render)}
    />
  );
}
