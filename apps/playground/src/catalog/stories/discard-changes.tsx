import { options } from '../controls';
import { DiscardChangesDemo } from '../demos/discard-changes-demo';
import { defineStory } from '../story';

const controls = {
  guard: options(['dialog', 'page']),
};

export const discardChangesStory = defineStory({
  slug: 'discard-changes',
  name: 'DiscardChangesDialog',
  category: 'overlays',
  about:
    'Asks before unsaved changes are lost: a dialog closing, a link leaving the page, a reload',
  module: '@jobber-space/components/discard-changes',
  imports: 'DiscardChangesDialog, useDiscardGuard, useLeaveGuard',
  controls,
  render: ({ guard }) => <DiscardChangesDemo guard={guard} />,
  code: (values) =>
    values.guard === 'dialog'
      ? `const guard = useDiscardGuard(name !== saved);\n\n<Dialog open={open} onOpenChange={guard.onOpenChange(setOpen)}>\n  <DialogContent>\n    …\n    <DiscardChangesDialog {...guard.dialog} />\n  </DialogContent>\n</Dialog>`
      : `const leave = useLeaveGuard(note !== saved);\n\n<DiscardChangesDialog {...leave.dialog} />`,
});
