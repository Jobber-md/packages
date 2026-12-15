'use client';

import { FileTextIcon, PlayIcon, PresentationIcon } from 'lucide-react';

import { Checkbox } from '@jobber-space/components/checkbox';
import { CheckboxGroup } from '@jobber-space/components/checkbox-group';
import {
  ChoiceCard,
  ChoiceCardContent,
  ChoiceCardDescription,
  ChoiceCardTitle,
} from '@jobber-space/components/choice-card';
import { FieldLegend, FieldSet } from '@jobber-space/components/fieldset';

const materials = [
  {
    value: 'document',
    title: 'Document',
    hint: 'A PDF or a Word file to read.',
    icon: FileTextIcon,
  },
  { value: 'video', title: 'Video', hint: 'A recording with chapters.', icon: PlayIcon },
  // Slides aren't on this plan: the card shows what an upgrade adds, but can't be ticked.
  {
    value: 'slides',
    title: 'Slides',
    hint: 'On the Team plan and above.',
    icon: PresentationIcon,
    disabled: true,
  },
];

export default function Several() {
  return (
    <FieldSet className="w-80">
      <FieldLegend>What the lesson includes</FieldLegend>
      <CheckboxGroup name="materials" defaultValue={['video']}>
        {materials.map((material) => (
          <ChoiceCard key={material.value}>
            <Checkbox value={material.value} disabled={material.disabled} />
            <ChoiceCardContent>
              <ChoiceCardTitle>
                <material.icon aria-hidden />
                {material.title}
              </ChoiceCardTitle>
              <ChoiceCardDescription>{material.hint}</ChoiceCardDescription>
            </ChoiceCardContent>
          </ChoiceCard>
        ))}
      </CheckboxGroup>
    </FieldSet>
  );
}
