import { TextLink } from '@jobber-space/components/text-link';

import { boolean, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  inline: boolean(),
  label: text('Forgot password?'),
};

export const textLinkStory = defineStory({
  slug: 'text-link',
  name: 'TextLink',
  category: 'actions',
  about: 'A link in a run of text or under a form; an app’s router link goes in render',
  module: '@jobber-space/components/text-link',
  imports: 'TextLink',
  controls,
  compact: true,
  matrix: ['inline'],
  render: ({ inline, label }) =>
    inline ? (
      <p className="max-w-xs text-md text-neutral">
        Can’t sign in? <TextLink href="#top">{label}</TextLink>
      </p>
    ) : (
      <TextLink href="#top" className="text-md">
        {label}
      </TextLink>
    ),
  code: (values) =>
    `${values.inline ? '<p>\n  Can’t sign in? ' : ''}<TextLink render={<Link href="/reset-password" />}>${values.label}</TextLink>${values.inline ? '\n</p>' : ''}`,
});
