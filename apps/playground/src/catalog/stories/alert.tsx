import { CircleCheckIcon, CircleXIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Alert, AlertBody, AlertTitle } from '@jobber-space/components/alert';
import { alertStyles } from '@jobber-space/components/alert/styles';

import { attributes, boolean, text, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(alertStyles, ['tone']),
  icon: boolean(true),
  title: text('Changes saved'),
  body: text('The test is published and its trainees get it in the bell.'),
};

const icons: Record<string, LucideIcon> = {
  success: CircleCheckIcon,
  warning: TriangleAlertIcon,
  danger: CircleXIcon,
};

export const alertStory = defineStory({
  slug: 'alert',
  name: 'Alert',
  category: 'feedback',
  about: 'A message in the page’s flow: an icon, a title, a line, by tone',
  module: '@jobber-space/components/alert',
  imports: 'Alert, AlertBody, AlertTitle',
  controls,
  matrix: ['tone'],
  render: ({ tone, icon, title, body }) => {
    const Icon = icons[tone ?? ''] ?? InfoIcon;

    return (
      <Alert tone={tone} className="w-96 max-w-full">
        {icon && <Icon aria-hidden />}
        <AlertBody>
          {title && <AlertTitle>{title}</AlertTitle>}
          <p>{body}</p>
        </AlertBody>
      </Alert>
    );
  },
  code: (values) =>
    `<Alert${attributes(controls, values, ['tone'])}>\n${values.icon ? '  <InfoIcon aria-hidden />\n' : ''}  <AlertBody>\n${values.title ? `    <AlertTitle>${values.title}</AlertTitle>\n` : ''}    <p>${values.body}</p>\n  </AlertBody>\n</Alert>`,
});
