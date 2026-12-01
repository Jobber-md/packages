import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@jobber-space/components/alert-dialog';
import { Button } from '@jobber-space/components/button';

import { attributes, boolean, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  tone: options(['primary', 'danger']),
  pending: boolean(true),
  description: boolean(true),
  title: text('Void this attempt?'),
};

// A second's wait with a spinner, as a request would, then it closes.
const voidAttempt = () => new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 1000));

export const alertDialogStory = defineStory({
  slug: 'alert-dialog',
  name: 'AlertDialog',
  category: 'overlays',
  about: 'A question that blocks the page until it is answered: Cancel, or the action itself',
  module: '@jobber-space/components/alert-dialog',
  imports:
    'AlertDialog, AlertDialogAction, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger',
  controls,
  render: ({ tone, pending, description, title }) => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" tone="neutral" />}>
        Void the attempt
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && (
            <AlertDialogDescription>
              It won’t count towards the limit or the result.
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="outline" tone="neutral" />}>
            Cancel
          </AlertDialogClose>
          <AlertDialogAction tone={tone} {...(pending && { action: voidAttempt })}>
            Void
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  code: (values) =>
    `<AlertDialog>\n  <AlertDialogTrigger render={<Button variant="outline" tone="neutral" />}>Void the attempt</AlertDialogTrigger>\n  <AlertDialogContent>\n    <AlertDialogHeader>\n      <AlertDialogTitle>${values.title}</AlertDialogTitle>${values.description ? '\n      <AlertDialogDescription>It won’t count towards the limit or the result.</AlertDialogDescription>' : ''}\n    </AlertDialogHeader>\n    <AlertDialogFooter>\n      <AlertDialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</AlertDialogClose>\n      <AlertDialogAction${attributes(controls, values, ['tone'])}${values.pending ? ' action={voidAttempt}' : ''}>Void</AlertDialogAction>\n    </AlertDialogFooter>\n  </AlertDialogContent>\n</AlertDialog>`,
});
