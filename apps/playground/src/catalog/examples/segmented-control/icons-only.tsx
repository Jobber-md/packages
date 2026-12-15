'use client';

import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from 'lucide-react';

import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@jobber-space/components/segmented-control';

const alignments = [
  { value: 'left', label: 'Align left', icon: AlignLeftIcon },
  { value: 'center', label: 'Align centre', icon: AlignCenterIcon },
  { value: 'right', label: 'Align right', icon: AlignRightIcon },
];

export default function IconsOnly() {
  return (
    <SegmentedControl aria-label="Text alignment" size="sm" defaultValue="left">
      <SegmentedControlIndicator />
      {alignments.map((alignment) => (
        // An icon has no words a screen reader can say, so each item takes a name.
        <SegmentedControlItem
          key={alignment.value}
          value={alignment.value}
          aria-label={alignment.label}
          title={alignment.label}
        >
          <alignment.icon aria-hidden />
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
