'use client';

import { StarIcon } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import { Card, CardDescription, CardTitle } from '@jobber-space/components/card';
import { LinkOverlay, LinkOverlayLink } from '@jobber-space/components/link-overlay';

export default function CourseCard() {
  const [starred, setStarred] = useState(false);

  return (
    <LinkOverlay
      render={<Card />}
      className="w-80 transition-colors duration-fast ease-out hover:bg-neutral-subtle-hover"
    >
      <CardTitle>
        {/* The title is the one real link; it stretches over the whole card. An app gives its router's link. */}
        <LinkOverlayLink href="#returns">Returns and refunds</LinkOverlayLink>
      </CardTitle>
      <CardDescription>3 of 8 steps · 35 minutes</CardDescription>
      <div className="flex items-center justify-between gap-2">
        <Badge tone="warning">Mandatory</Badge>
        {/* A button inside stays its own: pressing it doesn't open the course. */}
        <Button
          variant="ghost"
          tone="neutral"
          size="sm"
          aria-pressed={starred}
          onClick={() => setStarred(!starred)}
        >
          <StarIcon aria-hidden className={starred ? 'fill-current' : undefined} />
          {starred ? 'Starred' : 'Star'}
        </Button>
      </div>
    </LinkOverlay>
  );
}
