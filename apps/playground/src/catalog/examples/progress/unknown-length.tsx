'use client';

import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
} from '@jobber-space/components/progress';

export default function UnknownLength() {
  return (
    <Progress value={null} className="w-72">
      <ProgressLabel>Preparing the export</ProgressLabel>
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </Progress>
  );
}
