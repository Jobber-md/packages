import { Badge } from '@jobber-space/components/badge';
import { ScrollFade } from '@jobber-space/components/scroll-fade';
import { scrollFadeStyles } from '@jobber-space/components/scroll-fade/styles';

import { attributes, options, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(scrollFadeStyles, ['orientation']),
  items: options(['many', 'few']),
};

const topics = Array.from({ length: 16 }, (_, index) => `Topic ${index + 1}`);

const rows = Array.from({ length: 14 }, (_, index) => `Row ${index + 1}: question imported`);

export const scrollFadeStory = defineStory({
  slug: 'scroll-fade',
  name: 'ScrollFade',
  category: 'layout',
  about: 'A box that scrolls along one axis, its edges fading where there is more',
  module: '@jobber-space/components/scroll-fade',
  imports: 'ScrollFade',
  controls,
  matrix: ['orientation', 'items'],
  render: ({ orientation, items }) => {
    const count = items === 'many' ? undefined : 3;

    return (
      <div className="w-80 rounded-md border border-neutral">
        {orientation === 'horizontal' ? (
          <ScrollFade orientation="horizontal" className="p-3">
            <div className="flex w-max gap-2">
              {topics.slice(0, count).map((topic) => (
                <Badge key={topic} tone="neutral">
                  {topic}
                </Badge>
              ))}
            </div>
          </ScrollFade>
        ) : (
          <ScrollFade orientation="vertical" className="max-h-48 p-3">
            <ul className="flex flex-col gap-2 text-md text-neutral">
              {rows.slice(0, count).map((row) => (
                <li key={row}>{row}</li>
              ))}
            </ul>
          </ScrollFade>
        )}
      </div>
    );
  },
  code: (values) =>
    `<div className="rounded-md border">\n  <ScrollFade${attributes(controls, values, ['orientation'])}${values.orientation === 'vertical' ? ' className="max-h-48"' : ''}>\n    ${values.orientation === 'horizontal' ? '<div className="flex w-max gap-2">…</div>' : '<ul>…</ul>'}\n  </ScrollFade>\n</div>`,
});
