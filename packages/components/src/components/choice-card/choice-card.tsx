'use client';

import * as Sdk from '@ui-sdk/react/field';
import type { ComponentProps } from 'react';

import { defined } from '#/sdk/loose.js';
import type { Loose } from '#/sdk/loose.js';
import { cn, mergeClass } from '#/utils/cn.js';

import { choiceCardStyles } from './choice-card.styles.js';

/*
 * An option as a card: a title, a line on what it means, an icon in the title. The control is
 * ui-sdk's own, our `Radio` (in a `RadioGroup`) or `Checkbox`, the card's first child; the
 * card is a ui-sdk field around it, so the title names the control and the description
 * describes it (`aria-labelledby`, `aria-describedby`), the arrow keys and the form's value
 * stay the group's. The control's hit area covers the card.
 *
 *   <RadioGroup aria-labelledby="order-title" className="grid gap-2 sm:grid-cols-3">
 *     <ChoiceCard>
 *       <Radio value="free"><RadioIndicator /></Radio>
 *       <ChoiceCardContent>
 *         <ChoiceCardTitle><ShuffleIcon aria-hidden />Any order</ChoiceCardTitle>
 *         <ChoiceCardDescription>Steps open all at once.</ChoiceCardDescription>
 *       </ChoiceCardContent>
 *     </ChoiceCard>
 *   </RadioGroup>
 *
 * The parts' `data-slot`s are ui-sdk's field's (`field`, `field-label`, `field-description`)
 * but the content's, `choice-card-content`.
 */

const styles = choiceCardStyles();

type SdkFieldProps = ComponentProps<typeof Sdk.Field>;

export function ChoiceCard({ className, ...props }: Loose<SdkFieldProps>) {
  return <Sdk.Field {...defined(props)} className={mergeClass(styles.root(), className)} />;
}

/** The title and the description, one under the other, beside the control. */
export function ChoiceCardContent({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span data-slot="choice-card-content" className={cn(styles.content(), className)} {...props} />
  );
}

type SdkFieldLabelProps = ComponentProps<typeof Sdk.FieldLabel>;

/** Names the control; an icon before the text takes the title's size. */
export function ChoiceCardTitle({ className, ...props }: Loose<SdkFieldLabelProps>) {
  return <Sdk.FieldLabel {...defined(props)} className={mergeClass(styles.title(), className)} />;
}

type SdkFieldDescriptionProps = ComponentProps<typeof Sdk.FieldDescription>;

export function ChoiceCardDescription({ className, ...props }: Loose<SdkFieldDescriptionProps>) {
  return (
    <Sdk.FieldDescription
      {...defined(props)}
      className={mergeClass(styles.description(), className)}
    />
  );
}
