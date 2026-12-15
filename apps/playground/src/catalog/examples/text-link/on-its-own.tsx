'use client';

import { ArrowLeftIcon } from 'lucide-react';

import { TextLink } from '@jobber-space/components/text-link';

export default function OnItsOwn() {
  return (
    <div className="flex w-80 items-center justify-between text-md">
      <TextLink href="#sign-in" underline="hover" className="inline-flex items-center gap-1">
        <ArrowLeftIcon aria-hidden className="size-icon-md" />
        Back to sign in
      </TextLink>
      <TextLink href="#help" underline="hover">
        Need help?
      </TextLink>
    </div>
  );
}
