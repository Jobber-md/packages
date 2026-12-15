'use client';

import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  createConfirm,
} from '@jobber-space/components/alert-dialog';
import { Button } from '@jobber-space/components/button';
import { toast } from '@jobber-space/components/toast';

interface Material {
  id: string;
  title: string;
}

const initial: Material[] = [
  { id: 'greeting', title: 'Greeting the caller' },
  { id: 'returns', title: 'Returns and refunds' },
  { id: 'escalation', title: 'When to escalate' },
];

export default function Confirm() {
  const [materials, setMaterials] = useState(initial);

  // One question for the whole list, asked with the row it is about.
  const [confirm] = useState(() => createConfirm<Material>());

  const remove = async (material: Material) => {
    if (!(await confirm(material))) {
      return;
    }

    setMaterials((current) => current.filter((item) => item.id !== material.id));
    toast.success(`“${material.title}” removed`);
  };

  return (
    <>
      <ul className="flex w-full max-w-sm flex-col">
        {materials.map((material) => (
          <li
            key={material.id}
            className="flex items-center justify-between gap-3 border-t border-neutral py-2 first:border-t-0"
          >
            <span className="text-md text-neutral">{material.title}</span>
            <Button
              variant="ghost"
              tone="neutral"
              size="sm"
              aria-label={`Remove ${material.title}`}
              onClick={() => remove(material)}
            >
              <Trash2Icon aria-hidden />
            </Button>
          </li>
        ))}
      </ul>

      <AlertDialog controller={confirm.controller}>
        <AlertDialogContent<Material> size="sm">
          {(state) => (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove “{state.payload?.title}”?</AlertDialogTitle>
                <AlertDialogDescription>
                  People assigned to it won’t see it any more.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel />
                <AlertDialogAction tone="danger">Remove</AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
