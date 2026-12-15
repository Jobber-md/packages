'use client';

import { Button } from '@jobber-space/components/button';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@jobber-space/components/popover';

export default function MoreAbout() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" tone="neutral" />}>
        Before the retake
      </PopoverTrigger>
      <PopoverContent className="w-64">
        <PopoverHeader>
          <PopoverTitle>Recommended materials</PopoverTitle>
          <PopoverDescription>
            Read chapter 3 of the call script, then listen to two calls scored above 90%.
          </PopoverDescription>
        </PopoverHeader>
        <PopoverFooter>
          <PopoverClose render={<Button size="sm" />}>Got it</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
