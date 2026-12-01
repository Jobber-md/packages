import { Button } from '@jobber-space/components/button';
import { toast } from '@jobber-space/components/toast';

import { boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  type: options(['success', 'error', 'warning', 'info', 'loading', 'default']),
  title: text('Test assigned'),
  description: text('Product knowledge, due Friday.'),
  action: boolean(),
};

export const toastStory = defineStory({
  slug: 'toast',
  name: 'Toast',
  category: 'feedback',
  about: 'A short message in the corner after an action; `<Toaster />` is in the root layout',
  module: '@jobber-space/components/toast',
  imports: 'toast',
  controls,
  matrix: ['type'],
  render: ({ type, title, description, action }) => (
    <Button
      variant="outline"
      tone="neutral"
      onClick={() =>
        toast({
          type,
          title,
          description: description || undefined,
          ...(action && { action: { label: 'Undo' } }),
        })
      }
    >
      Show a {type} toast
    </Button>
  ),
  code: (values) =>
    `toast({ type: '${values.type}', title: '${values.title}'${values.description ? `, description: '${values.description}'` : ''}${values.action ? ", action: { label: 'Undo' }" : ''} });`,
});
