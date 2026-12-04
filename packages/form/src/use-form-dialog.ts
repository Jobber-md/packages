'use client';

import type { DialogOpenChangeDetails } from '@jobber-space/components/dialog';
import { useDiscardGuard } from '@jobber-space/components/discard-changes';
import type { DiscardGuardDialog } from '@jobber-space/components/discard-changes';

import { useFormStore } from './use-form.js';
import type { FormStore } from './use-form.js';

/** What useFormDialog needs of a form: whether it has changes (its store), and going back. */
interface DialogForm<Values> {
  readonly store: FormStore<Values>;
  reset: (next?: Values) => void;
}

export interface FormDialogOptions<Values> {
  /** The dialog's own setter: the open state stays the caller's (a trigger's, a row's menu). */
  onOpenChange: (open: boolean) => void;
  /**
   * What the form goes back to once it has closed, when its defaults come from props that may
   * have changed since it was made (the record being edited). Without them it goes back to
   * those it was made with, or to the last `reset(values)`.
   */
  defaults?: Values | undefined;
  /** Whether closing loses anything, when it isn't the form's changes alone (a file chosen beside it). */
  changed?: boolean | undefined;
  /** Runs once the dialog has finished opening or closing, after the form's reset. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
}

/** What useFormDialog gives: the Dialog root's props, and its DiscardChangesDialog's. */
export interface FormDialog {
  /** The Dialog root's: `<Dialog open={open} {...dialog.props}>`. */
  props: {
    onOpenChange: (open: boolean, details: DialogOpenChangeDetails) => void;
    onOpenChangeComplete: (open: boolean) => void;
  };
  /** The question's: `<DiscardChangesDialog {...dialog.discard} />`, inside the content. */
  discard: DiscardGuardDialog;
}

/**
 * A dialog whose content is a form of useForm: closing it with changes asks "Discard
 * changes?" first (useDiscardGuard of `@jobber-space/components/discard-changes`), whichever
 * way it closes, and once it has closed the form goes back to its starting point, so the next
 * opening is clean.
 *
 * ```tsx
 * const form = useForm(Schema, {
 *   defaults,
 *   onSubmit: async (values) => {
 *     …
 *     setOpen(false); // after a success nothing is lost: it closes without asking
 *   },
 * });
 * const dialog = useFormDialog(form, { onOpenChange: setOpen });
 *
 * <Dialog open={open} {...dialog.props}>
 *   <DialogContent>
 *     <DialogHeader>…</DialogHeader>
 *     <Form {...form.props}>
 *       …
 *       <DialogFooter>
 *         <DialogClose render={<Button variant="outline" tone="neutral" />}>Cancel</DialogClose>
 *         <Button {...form.submit} disabled={pending}>Save</Button>
 *       </DialogFooter>
 *     </Form>
 *     <DiscardChangesDialog {...dialog.discard} />
 *   </DialogContent>
 * </Dialog>
 * ```
 *
 * The question goes inside the content, so it stacks over the form: Escape there closes the
 * question alone. A reload or closing the tab with changes gets the browser's own question.
 */
export function useFormDialog<Values>(
  form: DialogForm<Values>,
  { onOpenChange, defaults, changed, onOpenChangeComplete }: FormDialogOptions<Values>,
): FormDialog {
  const formChanged = useFormStore(form, (state) => state.changed);
  const guard = useDiscardGuard(changed ?? formChanged);

  return {
    props: {
      onOpenChange: guard.onOpenChange(onOpenChange),
      onOpenChangeComplete: (open: boolean) => {
        if (!open) {
          form.reset(defaults);
        }

        onOpenChangeComplete?.(open);
      },
    },
    discard: guard.dialog,
  };
}
