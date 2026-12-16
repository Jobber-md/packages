'use client';

import { DownloadIcon, ListFilterIcon, SettingsIcon } from 'lucide-react';

import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';

export default function WithIcon() {
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" tone="neutral">
        <DownloadIcon aria-hidden />
        Export
      </Button>
      <Button variant="outline" tone="neutral">
        <ListFilterIcon aria-hidden />
        Filters
        <Badge>3</Badge>
      </Button>
      <Button variant="ghost" tone="neutral" aria-label="Settings">
        <SettingsIcon aria-hidden />
      </Button>
    </div>
  );
}
