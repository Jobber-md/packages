import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@jobber-space/components/progress';

import { playgroundLocale } from '#/lib/locale';

import { boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  value: options(['66', '0', '100', 'indeterminate']),
  label: text('Uploading the recording'),
  showValue: boolean(true),
};

export const progressStory = defineStory({
  slug: 'progress',
  name: 'Progress',
  category: 'feedback',
  about: 'How far a task got: a bar that fills, or slides while the end is unknown',
  module: '@jobber-space/components/progress',
  imports: 'Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue',
  controls,
  matrix: ['value'],
  render: ({ value, label, showValue }) => (
    <Progress
      value={value === 'indeterminate' ? null : Number(value)}
      locale={playgroundLocale}
      className="w-72"
    >
      <ProgressLabel>{label}</ProgressLabel>
      {showValue && <ProgressValue />}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </Progress>
  ),
  code: (values) =>
    `<Progress value={${values.value === 'indeterminate' ? 'null' : values.value}} locale={locale}>\n  <ProgressLabel>${values.label}</ProgressLabel>${values.showValue ? '\n  <ProgressValue />' : ''}\n  <ProgressTrack>\n    <ProgressIndicator />\n  </ProgressTrack>\n</Progress>`,
});
