import { Badge } from '@jobber-space/components/badge';
import { ScrollArea, ScrollAreaContent } from '@jobber-space/components/scroll-area';

import { attributes, boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  axis: options(['vertical', 'horizontal', 'both']),
  type: options(['hover', 'scroll', 'auto', 'always']),
  stickToEnd: boolean(),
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

export const scrollAreaStory = defineStory({
  slug: 'scroll-area',
  name: 'ScrollArea',
  category: 'layout',
  about: 'A box that scrolls natively, with thin scrollbars drawn over its edges',
  module: '@jobber-space/components/scroll-area',
  imports: 'ScrollArea, ScrollAreaContent',
  controls,
  render: ({ axis, type, stickToEnd }) => (
    <ScrollArea
      // A new stickiness starts over: the view starts at the end only on mount.
      key={String(stickToEnd)}
      stickToEnd={stickToEnd}
      orientation={axis}
      label={labels[axis]}
      type={type}
      className="h-48 w-72 rounded-lg border border-neutral"
    >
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
    </ScrollArea>
  ),
  code: (values) =>
    `<ScrollArea orientation="${values.axis}" label="${labels[values.axis]}"${attributes(controls, values, ['type', 'stickToEnd'])} className="h-48 w-72">\n  <ScrollAreaContent>…</ScrollAreaContent>\n</ScrollArea>`,
});
