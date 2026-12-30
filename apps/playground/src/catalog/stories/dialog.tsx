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
import { Field, FieldLabel } from '@jobber-space/components/field';
import { Input } from '@jobber-space/components/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@jobber-space/components/table';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look, options, text } from '../controls';
import { defineStory } from '../story';

const controls = {
  size: look(themeVariants['dialog-content'].size),
  // A table of six columns is what the widest size, 2xl, is for.
  body: options(['form', 'long list', 'table']),
  description: boolean(true),
  closeButton: boolean(true),
  shortcut: boolean(),
  title: text('Rename the group'),
};

const steps = Array.from({ length: 40 }, (_, index) => `Script step ${index + 1}`);

const attempts = [
  ['Ana Popescu', 'ana@example.com', 'Customer care basics', '92%', '14 min', '12 Nov'],
  ['Ion Rusu', 'ion@example.com', 'Hotline script, wave 3', '78%', '22 min', '11 Nov'],
  ['Elena Ciobanu', 'elena@example.com', 'Product knowledge', '85%', '18 min', '10 Nov'],
  ['Victor Lungu', 'victor@example.com', 'Customer care basics', '64%', '25 min', '9 Nov'],
] as const;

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
      <DialogContent size={given(size)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>The new name shows in every list at once.</DialogDescription>
          )}
        </DialogHeader>
        <DialogBody>
          {body === 'form' && (
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input defaultValue="Hotline, wave 3" />
            </Field>
          )}
          {body === 'table' && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Test</TableHead>
                  <TableHead className="text-end">Score</TableHead>
                  <TableHead className="text-end">Time</TableHead>
                  <TableHead className="text-end">Taken</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attempts.map(([name, email, test, score, time, taken]) => (
                  <TableRow key={email}>
                    <TableCell variant="name">{name}</TableCell>
                    <TableCell variant="meta">{email}</TableCell>
                    <TableCell variant="fact">{test}</TableCell>
                    <TableCell variant="fact" className="text-end">
                      {score}
                    </TableCell>
                    <TableCell variant="meta" className="text-end">
                      {time}
                    </TableCell>
                    <TableCell variant="meta" className="text-end">
                      {taken}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {body === 'long list' && (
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
