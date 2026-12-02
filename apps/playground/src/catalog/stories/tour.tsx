import { attributes, boolean, options } from '../controls';
import { TourDemo } from '../demos/tour-demo';
import { defineStory } from '../story';

const controls = {
  welcome: boolean(true),
  side: options(['right', 'bottom', 'left', 'top']),
  layout: options(['auto', 'card']),
  // Whose element comes 1.5 s late, as a block streaming in: the tour waits for it. `tests`
  // is the first step without the welcome, `avatar` the last.
  late: options(['none', 'tests', 'avatar']),
};

export const tourStory = defineStory({
  slug: 'tour',
  name: 'Tour',
  category: 'overlays',
  about:
    'A product tour, a step at a time beside its element; the app keeps the step and what was seen',
  module: '@jobber-space/components/tour',
  imports:
    'Tour, TourActions, TourBack, TourContent, TourDescription, TourFooter, TourHeader, TourNext, TourProgress, TourSkip, TourSpotlight, TourTitle, useTourAnchor',
  controls,
  render: ({ welcome, side, layout, late }) => (
    <TourDemo welcome={welcome} side={side} layout={layout} late={late} />
  ),
  code: (values) =>
    `const anchor = useTourAnchor(step.target ? \`[data-tour="\${step.target}"]\` : null);\nconst last = index + 1 === steps.length;\n\n<Tour\n  open={open}\n  step={index}\n  count={steps.length}\n  anchor={anchor.element}\n  pending={anchor.status === 'waiting'}${values.layout === 'card' ? '\n  layout="card"' : ''}${values.welcome ? '\n  modal={step.target === null}' : ''}\n  onStepChange={setIndex}\n  onClose={(outcome) => setOpen(false)}\n>\n  <TourSpotlight />\n  <TourContent${attributes(controls, values, ['side'])} aria-label="Product tour">\n    <TourHeader>\n      <TourProgress>{index + 1} / {steps.length}</TourProgress>\n      <TourTitle>{step.title}</TourTitle>\n      <TourDescription>{step.text}</TourDescription>\n    </TourHeader>\n    <TourFooter>\n      <TourSkip>Skip</TourSkip>\n      <TourActions>\n        <TourBack>Back</TourBack>\n        <TourNext>{last ? 'Done' : 'Next'}</TourNext>\n      </TourActions>\n    </TourFooter>\n  </TourContent>\n</Tour>`,
});
