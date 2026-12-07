import { Button } from '@jobber-space/components/button';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from '@jobber-space/components/dialog';
import { dialogStyles } from '@jobber-space/components/dialog/styles';
import { Field, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';

import { attributes, boolean, options, text, variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(dialogStyles, ['size']),
  body: options(['form', 'long list']),
  description: boolean(true),
  closeButton: boolean(true),
  shortcut: boolean(),
  title: text('Rename the group'),
};

const steps = Array.from({ length: 40 }, (_, index) => `Script step ${index + 1}`);

export const dialogStory = defineStory({
  slug: 'dialog',
  name: 'Dialog',
  category: 'overlays',
  about: 'A window over the page: a title, a body that scrolls, and the buttons that stay',
  module: '@jobber-space/components/dialog',
  imports:
    'Dialog, DialogBody, DialogClose, DialogCloseButton, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogShortcut, DialogTitle, DialogTrigger',
  controls,
  render: ({ size, body, description, closeButton, title, shortcut }) => (
    <Dialog>
      <DialogTrigger
        render={<Button variant="outline" tone="neutral" />}
        {...(shortcut && { shortcut: 'mod+j' })}
      >
        Open the dialog
        {shortcut && <DialogShortcut />}
      </DialogTrigger>
      <DialogContent size={size}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>The new name shows in every list at once.</DialogDescription>
          )}
        </DialogHeader>
        <DialogBody>
          {body === 'form' ? (
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input defaultValue="Hotline, wave 3" />
            </Field>
          ) : (
            <ul className="flex flex-col">
              {steps.map((step) => (
                <li key={step} className="border-t border-neutral py-2.5 text-md first:border-t-0">
                  {step}
                </li>
              ))}
            </ul>
          )}
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save</DialogClose>
        </DialogFooter>
        {closeButton && <DialogCloseButton />}
      </DialogContent>
    </Dialog>
  ),
  code: (values) =>
    `<Dialog>\n  <DialogTrigger render={<Button variant="outline" tone="neutral" />}${values.shortcut ? ' shortcut="mod+j"' : ''}>Open the dialog${values.shortcut ? ' <DialogShortcut />' : ''}</DialogTrigger>\n  <DialogContent${attributes(controls, values, ['size'])}>\n    <DialogHeader>\n      <DialogTitle>${values.title}</DialogTitle>${values.description ? '\n      <DialogDescription>The new name shows in every list at once.</DialogDescription>' : ''}\n    </DialogHeader>\n    <DialogBody>…</DialogBody>\n    <DialogFooter>\n      <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>\n      <DialogClose render={<Button />}>Save</DialogClose>\n    </DialogFooter>${values.closeButton ? '\n    <DialogCloseButton />' : ''}\n  </DialogContent>\n</Dialog>`,
});
