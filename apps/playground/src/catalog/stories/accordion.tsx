import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@jobber-space/components/accordion';

import { attributes, boolean } from '../controls';
import { defineStory } from '../story';

const controls = {
  open: boolean(true),
  multiple: boolean(),
  disabled: boolean(),
};

const questions = [
  {
    value: 'score',
    question: 'What is the passing score?',
    answer: 'Each test sets its own; 80% unless the trainer changes it.',
  },
  {
    value: 'attempts',
    question: 'How many attempts do I have?',
    answer: 'Three. A trainer can allow more after a review.',
  },
  {
    value: 'pause',
    question: 'Can I pause a test?',
    answer: 'No: a started attempt runs until its time is up.',
  },
];

export const accordionStory = defineStory({
  slug: 'accordion',
  name: 'Accordion',
  category: 'layout',
  about: 'Questions that open one at a time, or several with multiple',
  module: '@jobber-space/components/accordion',
  imports: 'Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger',
  controls,
  matrix: ['open'],
  render: ({ open, multiple, disabled }) => (
    // A new key per first state: defaultValue is read once, on mount.
    <Accordion
      key={`${open}-${multiple}`}
      defaultValue={open ? ['score'] : []}
      multiple={multiple}
      disabled={disabled}
      className="w-96"
    >
      {questions.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionHeader>
            <AccordionTrigger>{item.question}</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>{item.answer}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  ),
  code: (values) =>
    `<Accordion${values.open ? ` defaultValue={['score']}` : ''}${attributes(controls, values, ['multiple', 'disabled'])}>\n  <AccordionItem value="score">\n    <AccordionHeader>\n      <AccordionTrigger>What is the passing score?</AccordionTrigger>\n    </AccordionHeader>\n    <AccordionPanel>…</AccordionPanel>\n  </AccordionItem>\n  …\n</Accordion>`,
});
