import { UseFormDialogDemo } from '../demos/use-form-dialog-demo';
import { defineStory } from '../story';

export const useFormDialogStory = defineStory({
  slug: 'use-form-dialog',
  name: 'useFormDialog',
  category: 'inputs',
  about:
    'A form in a dialog: closing it with changes asks first, and the next opening starts clean',
  module: '@jobber-space/form/use-form-dialog',
  imports: 'useFormDialog',
  controls: {},
  render: () => <UseFormDialogDemo />,
  code: () =>
    `const dialog = useFormDialog(form, { onOpenChange: setOpen, defaults: member });\n\n<Dialog open={open} {...dialog.props}>\n  <DialogContent>\n    <DialogHeader>…</DialogHeader>\n    <Form {...form.props}>\n      …\n      <DialogFooter>\n        <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>\n        <Button {...form.submit} disabled={pending}>Save</Button>\n      </DialogFooter>\n    </Form>\n    <DiscardChangesDialog {...dialog.discard} />\n  </DialogContent>\n</Dialog>`,
});
