import { CircleCheckIcon, CircleXIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Alert, AlertBody, AlertSkeleton, AlertTitle } from '@jobber-space/components/alert';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  tone: options(themeVariants.tone, 'neutral'),
  icon: boolean(true),
  title: text('Changes saved'),
  body: text('The test is published and its trainees get it in the bell.'),
  loading: boolean(),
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
  imports: 'Alert, AlertBody, AlertSkeleton, AlertTitle',
  controls,
  render: ({ tone, icon, title, body, loading }) => {
    const Icon = icons[tone ?? ''] ?? InfoIcon;

    if (loading) {
      // The default text takes two lines at this width.
      return <AlertSkeleton titled={Boolean(title)} lines={2} className="w-96 max-w-full" />;
    }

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
    values.loading
      ? `<AlertSkeleton${values.title ? ' titled' : ''} lines={2} />`
      : `<Alert${attributes(controls, values, ['tone'])}>\n${values.icon ? '  <InfoIcon aria-hidden />\n' : ''}  <AlertBody>\n${values.title ? `    <AlertTitle>${values.title}</AlertTitle>\n` : ''}    <p>${values.body}</p>\n  </AlertBody>\n</Alert>`,
});
