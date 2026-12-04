import { Flag } from '@jobber-space/components/flag';

import { options } from '../controls';
import { defineStory } from '../story';

const controls = {
  size: options(['icon', 'large']),
};

const countries = [
  { code: 'MD', name: 'Moldova' },
  { code: 'RO', name: 'Romania' },
  { code: 'UA', name: 'Ukraine' },
  { code: 'JP', name: 'Japan' },
  { code: 'BR', name: 'Brazil' },
  { code: 'CH', name: 'Switzerland' },
];

export const flagStory = defineStory({
  slug: 'flag',
  name: 'Flag',
  category: 'display',
  about: "A country's flag beside its name, loaded only once a page shows one",
  module: '@jobber-space/components/flag',
  imports: 'Flag',
  controls,
  render: ({ size }) => (
    <ul className="flex flex-col gap-2 text-md">
      {countries.map((country) => (
        <li key={country.code} className="flex items-center gap-2">
          <Flag code={country.code} className={size === 'large' ? 'h-6' : undefined} />
          {country.name}
        </li>
      ))}
    </ul>
  ),
  code: (values) =>
    `<Flag code="MD"${values.size === 'large' ? ' className="h-6"' : ''} /> Moldova`,
});
