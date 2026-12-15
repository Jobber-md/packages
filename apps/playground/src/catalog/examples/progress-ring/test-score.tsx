'use client';

import { ProgressRing } from '@jobber-space/components/progress-ring';

const score = 82;

const passMark = 70;

export default function TestScore() {
  const passed = score >= passMark;

  return (
    <div className="flex items-center gap-4">
      <ProgressRing
        value={score}
        mark={passMark}
        tone={passed ? 'success' : 'danger'}
        aria-label={`Score: ${score} of 100, pass at ${passMark}`}
      >
        {/* The ring's name already says the number, so the one in its middle is for the eye. */}
        <span aria-hidden className="text-heading-3 tabular-nums">
          {score}
        </span>
      </ProgressRing>
      <div className="flex flex-col">
        <span className="text-md font-medium text-neutral">
          {passed ? 'Passed' : 'Not passed yet'}
        </span>
        <span className="text-sm text-neutral-muted">Customer care basics, attempt 2</span>
      </div>
    </div>
  );
}
