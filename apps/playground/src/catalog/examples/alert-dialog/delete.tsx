'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@jobber-space/components/alert-dialog';
import { Button } from '@jobber-space/components/button';
import { toast } from '@jobber-space/components/toast';

// A second of an invented request, as a delete on a server would take; true closes the dialog.
async function deleteTest() {
  await new Promise<void>((done) => setTimeout(done, 1000));

  toast.success('Test deleted');

  return true;
}

export default function Delete() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" tone="danger" />}>
        Delete the test
      </AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “Customer care basics”?</AlertDialogTitle>
          <AlertDialogDescription>
            Its 48 attempts go with it. This can’t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel />
          <AlertDialogAction tone="danger" action={deleteTest}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
