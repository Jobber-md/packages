import { AwardIcon } from 'lucide-react';

import { IconTile } from '@jobber-space/components/icon-tile';
import { ProgressRing } from '@jobber-space/components/progress-ring';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  size: look(themeVariants['progress-ring'].size),
  tone: options(themeVariants.tone, 'primary'),
  kind: options(['score', 'levels']),
  progress: options(['high', 'low', 'full']),
  mark: boolean(true),
  preview: boolean(true),
};

// A score of 100 with its pass mark at 70; a skill's level of four.
const scores = { low: 35, high: 82, full: 100 } as const;

const levels = { low: 1, high: 3, full: 4 } as const;

const LEVELS = 4;

const PASS_MARK = 70;

export const progressRingStory = defineStory({
  slug: 'progress-ring',
  name: 'ProgressRing',
  category: 'display',
  about: 'A value as an arc round its content: a score with its pass mark, or a skill’s levels',
  module: '@jobber-space/components/progress-ring',
  imports: 'ProgressRing',
  controls,
  compact: 'tone',
  render: ({ size, tone, kind, progress, mark, preview }) => {
    if (kind === 'score') {
      const value = scores[progress];

      return (
        <ProgressRing
          size={given(size)}
          tone={tone}
          value={value}
          {...(mark && { mark: PASS_MARK })}
          aria-label={`${value} of 100${mark ? `, pass at ${PASS_MARK}` : ''}`}
        >
          <span aria-hidden className="text-heading-3 tabular-nums">
            {value}
          </span>
        </ProgressRing>
      );
    }

    const level = levels[progress];

    // The next level shows while the ring's `group/ring` is hovered or focused.
    return (
      <span className="group/ring flex flex-col items-center gap-2">
        <ProgressRing
          size={given(size)}
          tone={tone}
          value={level}
          max={LEVELS}
          segments={LEVELS}
          {...(preview && level < LEVELS && { preview: level + 1 })}
          aria-label={`Level ${level} of ${LEVELS}`}
        >
          <IconTile
            size={size === 'sm' ? 'sm' : undefined}
            tone={tone === 'warning' ? 'warning' : 'primary'}
          >
            <AwardIcon aria-hidden />
          </IconTile>
        </ProgressRing>
        <span className="text-sm text-neutral-muted">
          {level} of {LEVELS}
        </span>
      </span>
    );
  },
  code: (values) => {
    const props = attributes(controls, values, ['size', 'tone']);

    if (values.kind === 'score') {
      const value = scores[values.progress];

      return `<ProgressRing${props} value={${value}}${values.mark ? ` mark={${PASS_MARK}}` : ''} aria-label="${value} of 100">\n  <span aria-hidden>${value}</span>\n</ProgressRing>`;
    }

    const level = levels[values.progress];
    const preview = values.preview && level < LEVELS ? ` preview={${level + 1}}` : '';

    return `<span className="group/ring">\n  <ProgressRing${props} value={${level}} max={${LEVELS}} segments={${LEVELS}}${preview} aria-label="Level ${level} of ${LEVELS}">\n    <IconTile><AwardIcon aria-hidden /></IconTile>\n  </ProgressRing>\n</span>`;
  },
});
