'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from '@jobber-space/components/avatar';

const reviewers = [
  { email: 'ana@example.com', initials: 'AR' },
  { email: 'ion@example.com', initials: 'IC' },
  { email: 'elena@example.com', initials: 'EP' },
];

export default function Group() {
  return (
    <div className="flex items-center gap-3">
      {/* The names are in the text beside the row, so the avatars are only a picture of them. */}
      <AvatarGroup aria-hidden>
        {reviewers.map((reviewer) => (
          <Avatar key={reviewer.email} size="sm">
            <AvatarFallback>{reviewer.initials}</AvatarFallback>
          </Avatar>
        ))}
        <AvatarGroupCount size="sm">+2</AvatarGroupCount>
      </AvatarGroup>
      <span className="text-sm text-neutral-muted">
        Ana Rusu, Ion Ceban and 3 others reviewed it
      </span>
    </div>
  );
}
