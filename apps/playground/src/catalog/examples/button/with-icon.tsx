'use client';

import { DownloadIcon, SettingsIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';

export default function WithIcon() {
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" tone="neutral">
        <DownloadIcon aria-hidden />
        Export
      </Button>
      <Button variant="ghost" tone="neutral" aria-label="Settings">
        <SettingsIcon aria-hidden />
      </Button>
    </div>
  );
}
