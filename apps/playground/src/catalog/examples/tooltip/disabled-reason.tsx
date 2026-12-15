'use client';

import { Button } from '@jobber-space/components/button';
import { toast } from '@jobber-space/components/toast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';

// Two of the twenty questions are still without an answer.
const unanswered = 2;

export default function DisabledReason() {
  const disabled = unanswered > 0;

  return (
    <Tooltip>
      <TooltipTrigger
        // Still focusable while disabled, so the keyboard reaches it and hears why.
        render={<Button disabled={disabled} focusableWhenDisabled />}
        onClick={() => toast.success('Answers sent')}
      >
        Finish the test
      </TooltipTrigger>
      {disabled && (
        <TooltipContent>Answer every question first: {unanswered} are left.</TooltipContent>
      )}
    </Tooltip>
  );
}
