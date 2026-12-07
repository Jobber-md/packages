import { attributes, boolean, options } from '../controls';
import { TourDemo } from '../demos/tour-demo';
import { defineStory } from '../story';

const controls = {
  welcome: boolean(true),
  side: options(['right', 'bottom', 'left', 'top']),
  layout: options(['auto', 'card']),
  // Whose element comes 1.5 s late, as a block streaming in: the tour waits for it. `tests`
  // is the first step without the welcome, `avatar` the last; `never`, the search's never
  // comes, and useTour skips its step.
  late: options(['none', 'tests', 'avatar', 'never']),
};

export const tourStory = defineStory({
  slug: 'tour',
  name: 'Tour',
  category: 'overlays',
  about:
    'A product tour, a step at a time beside its element; the app keeps the step and what was seen',
  module: '@jobber-space/components/tour',
  imports:
    'Tour, TourActions, TourBack, TourContent, TourDescription, TourFooter, TourHeader, TourNext, TourProgress, TourSkip, TourSpotlight, TourTitle, useTour',
  controls,
  render: ({ welcome, side, layout, late }) => (
    <TourDemo welcome={welcome} side={side} layout={layout} late={late} />
  ),
  code: (values) =>
    `// Steps as data: { id, target: '[data-tour="nav-tests"]' }, or target: null for a centred step.\nconst tour = useTour(steps, { onClose: (outcome) => save(outcome) });\n\n<Button onClick={tour.start}>Show me round</Button>\n<Tour {...tour.props}${values.layout === 'card' ? ' layout="card"' : ''}>\n  <TourSpotlight />\n  <TourContent${attributes(controls, values, ['side'])} aria-label="Product tour">\n    <TourHeader>\n      <TourProgress>{tour.index + 1} / {tour.count}</TourProgress>\n      <TourTitle>{tour.step?.title}</TourTitle>\n      <TourDescription>{tour.step?.text}</TourDescription>\n    </TourHeader>\n    <TourFooter>\n      <TourSkip>Skip</TourSkip>\n      <TourActions>\n        <TourBack>Back</TourBack>\n        <TourNext>{tour.last ? 'Done' : 'Next'}</TourNext>\n      </TourActions>\n    </TourFooter>\n  </TourContent>\n</Tour>`,
});
