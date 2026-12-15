'use client';

import { BuildingIcon, UserIcon, UsersIcon } from 'lucide-react';

import {
  ChoiceCard,
  ChoiceCardContent,
  ChoiceCardDescription,
  ChoiceCardTitle,
} from '@jobber-space/components/choice-card';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';

const plans = [
  { value: 'solo', title: 'Solo', hint: 'One person, up to 50 clients.', icon: UserIcon },
  { value: 'team', title: 'Team', hint: 'Up to 10 people, shared clients.', icon: UsersIcon },
  {
    value: 'business',
    title: 'Business',
    hint: 'Any size, with roles and an audit log.',
    icon: BuildingIcon,
  },
];

export default function Plan() {
  return (
    // The legend names the group; each card's title names its own radio.
    <FieldSet className="w-80">
      <FieldLegend>Plan</FieldLegend>
      <RadioGroup name="plan" defaultValue="team">
        {plans.map((plan) => (
          <ChoiceCard key={plan.value}>
            <Radio value={plan.value} />
            <ChoiceCardContent>
              <ChoiceCardTitle>
                <plan.icon aria-hidden />
                {plan.title}
              </ChoiceCardTitle>
              <ChoiceCardDescription>{plan.hint}</ChoiceCardDescription>
            </ChoiceCardContent>
          </ChoiceCard>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
