import { Badge } from '@jobber-space/components/badge';
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '@jobber-space/components/scroll-area';

import { attributes, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  axis: options(['vertical', 'horizontal', 'both']),
  type: options(['hover', 'scroll', 'auto', 'always']),
};

const attempts = Array.from({ length: 12 }, (_, index) => ({
  id: `attempt-${index + 1}`,
  label: `Attempt ${index + 1}`,
  score: 60 + ((index * 13) % 40),
}));

const topics = Array.from({ length: 14 }, (_, index) => `Topic ${index + 1}`);

const people = [
  'Ana Rusu',
  'Ion Ceban',
  'Elena Popa',
  'Mihai Lupu',
  'Irina Cojocaru',
  'Dan Rotari',
];

const skills = Array.from({ length: 8 }, (_, index) => `Skill ${index + 1}`);

const labels = { vertical: 'Attempts', horizontal: 'Topics', both: 'Scores by skill' };

const scrollbars = {
  vertical:
    '\n  <ScrollAreaScrollbar orientation="vertical">\n    <ScrollAreaThumb />\n  </ScrollAreaScrollbar>',
  horizontal:
    '\n  <ScrollAreaScrollbar orientation="horizontal">\n    <ScrollAreaThumb />\n  </ScrollAreaScrollbar>',
};

export const scrollAreaStory = defineStory({
  slug: 'scroll-area',
  name: 'ScrollArea',
  category: 'layout',
  about: 'A box that scrolls natively, with thin scrollbars drawn over its edges',
  module: '@jobber-space/components/scroll-area',
  imports:
    'ScrollArea, ScrollAreaContent, ScrollAreaCorner, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport',
  controls,
  matrix: ['axis'],
  render: ({ axis, type }) => (
    <ScrollArea type={type} className="h-48 w-72 rounded-lg border border-neutral">
      <ScrollAreaViewport render={<section />} aria-label={labels[axis]}>
        <ScrollAreaContent className="p-3 text-md text-neutral">
          {axis === 'vertical' && (
            <ul className="flex flex-col gap-2">
              {attempts.map((attempt) => (
                <li key={attempt.id} className="flex justify-between gap-4">
                  {attempt.label}
                  <span className="text-neutral-muted tabular-nums">{attempt.score}%</span>
                </li>
              ))}
            </ul>
          )}
          {axis === 'horizontal' && (
            <div className="flex w-max gap-2">
              {topics.map((topic) => (
                <Badge key={topic} tone="neutral">
                  {topic}
                </Badge>
              ))}
            </div>
          )}
          {axis === 'both' && (
            <table className="w-max border-separate border-spacing-x-4 border-spacing-y-1.5 text-start">
              <thead>
                <tr>
                  <th className="text-start font-medium">Person</th>
                  {skills.map((skill) => (
                    <th key={skill} className="font-medium">
                      {skill}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {people.map((person, row) => (
                  <tr key={person}>
                    <td className="whitespace-nowrap">{person}</td>
                    {skills.map((skill, column) => (
                      <td key={skill} className="text-neutral-muted tabular-nums">
                        {60 + ((row * 7 + column * 11) % 40)}%
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </ScrollAreaContent>
      </ScrollAreaViewport>
      {axis !== 'horizontal' && (
        <ScrollAreaScrollbar orientation="vertical">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      )}
      {axis !== 'vertical' && (
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      )}
      {axis === 'both' && <ScrollAreaCorner />}
    </ScrollArea>
  ),
  code: (values) =>
    `<ScrollArea${attributes(controls, values, ['type'])} className="h-48 w-72">\n  <ScrollAreaViewport render={<section />} aria-label="${labels[values.axis]}">\n    <ScrollAreaContent>…</ScrollAreaContent>\n  </ScrollAreaViewport>${values.axis === 'horizontal' ? '' : scrollbars.vertical}${values.axis === 'vertical' ? '' : scrollbars.horizontal}${values.axis === 'both' ? '\n  <ScrollAreaCorner />' : ''}\n</ScrollArea>`,
});
