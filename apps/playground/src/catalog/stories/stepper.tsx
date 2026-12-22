import {
  Stepper,
  StepperDescription,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@jobber-space/components/stepper';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  orientation: options(['horizontal', 'vertical']),
  linear: boolean(true),
  descriptions: boolean(true),
};

const steps = [
  { value: 'address', title: 'Address', description: 'Where it ships', panel: 'Street and city.' },
  {
    value: 'delivery',
    title: 'Delivery',
    description: 'How fast it comes',
    panel: 'Standard or express.',
  },
  { value: 'payment', title: 'Payment', description: 'How you pay', panel: 'Card or transfer.' },
  { value: 'review', title: 'Review', description: 'Check and order', panel: 'The whole order.' },
];

export const stepperStory = defineStory({
  slug: 'stepper',
  name: 'Stepper',
  category: 'navigation',
  about:
    'A task taken a step at a time: the steps in order, the current one’s panel, Back and Next',
  module: '@jobber-space/components/stepper',
  imports:
    'Stepper, StepperDescription, StepperItem, StepperList, StepperNext, StepperPanel, StepperPrevious, StepperSeparator, StepperTitle, StepperTrigger',
  controls,
  render: ({ orientation, linear, descriptions }) => (
    <Stepper
      aria-label="Checkout"
      defaultValue="delivery"
      orientation={orientation}
      linear={linear}
      className="max-w-xl"
    >
      <StepperList>
        {steps.map((step) => (
          <StepperItem key={step.value} value={step.value}>
            <StepperTrigger />
            <StepperTitle>{step.title}</StepperTitle>
            {descriptions && <StepperDescription>{step.description}</StepperDescription>}
            <StepperSeparator />
          </StepperItem>
        ))}
      </StepperList>
      {steps.map((step) => (
        <StepperPanel key={step.value} value={step.value} className="text-md">
          {step.panel}
        </StepperPanel>
      ))}
      <StepperPrevious />
      <StepperNext />
    </Stepper>
  ),
  code: (values) =>
    `<Stepper aria-label="Checkout" defaultValue="delivery"${attributes(controls, values, ['orientation'])}${values.linear ? '' : ' linear={false}'}>\n  <StepperList>\n    {steps.map((step) => (\n      <StepperItem key={step.value} value={step.value}>\n        <StepperTrigger />\n        <StepperTitle>{step.title}</StepperTitle>${values.descriptions ? '\n        <StepperDescription>{step.description}</StepperDescription>' : ''}\n        <StepperSeparator />\n      </StepperItem>\n    ))}\n  </StepperList>\n  {steps.map((step) => (\n    <StepperPanel key={step.value} value={step.value}>…</StepperPanel>\n  ))}\n  <StepperPrevious />\n  <StepperNext />\n</Stepper>`,
});
