'use client';

import { useEffect, useRef, useState } from 'react';

import { Button } from '@jobber-space/components/button';
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@jobber-space/components/progress';

export default function Upload() {
  const [sent, setSent] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  // A timer left running would set the state of a page that has gone.
  useEffect(() => () => clearInterval(timer.current), []);

  // An invented upload: a tenth of the file every few hundred milliseconds.
  function upload() {
    clearInterval(timer.current);
    setSent(0);
    timer.current = setInterval(() => {
      setSent((current) => {
        const next = Math.min((current ?? 0) + 10, 100);

        if (next === 100) {
          clearInterval(timer.current);
        }

        return next;
      });
    }, 300);
  }

  return (
    <div className="flex w-72 flex-col items-start gap-3">
      {sent !== null && (
        <Progress value={sent} className="w-full">
          <ProgressLabel>
            {sent === 100 ? 'Uploaded' : 'Uploading call-recording.mp3'}
          </ProgressLabel>
          <ProgressValue />
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
      )}
      <Button variant="outline" tone="neutral" onClick={upload}>
        {sent === null ? 'Upload the recording' : 'Upload again'}
      </Button>
    </div>
  );
}
