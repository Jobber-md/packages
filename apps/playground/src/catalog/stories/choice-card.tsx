import { FileTextIcon, PlayIcon, PresentationIcon } from 'lucide-react';

import { Checkbox, CheckboxIndicator } from '@jobber-space/components/checkbox';
import { CheckboxGroup } from '@jobber-space/components/checkbox-group';
import {
  ChoiceCard,
  ChoiceCardContent,
  ChoiceCardDescription,
  ChoiceCardTitle,
} from '@jobber-space/components/choice-card';
import { Radio, RadioIndicator } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  control: options(['radio', 'checkbox']),
  icons: boolean(true),
  disabled: boolean(),
};

const kinds = [
  {
    value: 'document',
    title: 'Document',
    hint: 'A PDF or a Word file to read.',
    icon: FileTextIcon,
  },
  { value: 'video', title: 'Video', hint: 'A recording with chapters.', icon: PlayIcon },
  {
    value: 'slides',
    title: 'Slides',
    hint: 'A deck shown one slide at a time.',
    icon: PresentationIcon,
  },
];

export const choiceCardStory = defineStory({
  slug: 'choice-card',
  name: 'ChoiceCard',
  category: 'inputs',
  about: 'An option as a card around its radio or checkbox: a title, a line on what it means',
  module: '@jobber-space/components/choice-card',
  imports: 'ChoiceCard, ChoiceCardContent, ChoiceCardDescription, ChoiceCardTitle',
  controls,
  matrix: ['control'],
  render: ({ control, icons, disabled }) => {
    const cards = kinds.map((kind, index) => (
      <ChoiceCard key={kind.value}>
        {/* The last one shows a disabled option. */}
        {control === 'radio' ? (
          <Radio value={kind.value} disabled={disabled && index === kinds.length - 1}>
            <RadioIndicator />
          </Radio>
        ) : (
          <Checkbox value={kind.value} disabled={disabled && index === kinds.length - 1}>
            <CheckboxIndicator />
          </Checkbox>
        )}
        <ChoiceCardContent>
          <ChoiceCardTitle>
            {icons && <kind.icon aria-hidden />}
            {kind.title}
          </ChoiceCardTitle>
          <ChoiceCardDescription>{kind.hint}</ChoiceCardDescription>
        </ChoiceCardContent>
      </ChoiceCard>
    ));

    return control === 'radio' ? (
      <RadioGroup aria-label="Kind of material" defaultValue="video" className="w-80">
        {cards}
      </RadioGroup>
    ) : (
      <CheckboxGroup aria-label="Kinds of material" defaultValue={['video']} className="w-80">
        {cards}
      </CheckboxGroup>
    );
  },
  code: (values) => {
    const group = values.control === 'radio' ? 'RadioGroup' : 'CheckboxGroup';
    const value = values.control === 'radio' ? '"video"' : "{['video']}";
    const control =
      values.control === 'radio'
        ? '<Radio value="video">\n      <RadioIndicator />\n    </Radio>'
        : '<Checkbox value="video">\n      <CheckboxIndicator />\n    </Checkbox>';

    return `<${group} aria-label="Kind of material" defaultValue=${value}>\n  <ChoiceCard>\n    ${control}\n    <ChoiceCardContent>\n      <ChoiceCardTitle>${values.icons ? '\n        <PlayIcon aria-hidden />\n        Video\n      ' : 'Video'}</ChoiceCardTitle>\n      <ChoiceCardDescription>A recording with chapters.</ChoiceCardDescription>\n    </ChoiceCardContent>\n  </ChoiceCard>\n  …\n</${group}>`;
  },
});
