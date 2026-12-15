'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@jobber-space/components/avatar';

// An invented photo drawn as SVG; an app gives the address of the person's stored picture.
const photo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#f8b26a"/><circle cx="48" cy="38" r="18" fill="#5b3a62"/><path d="M14 96c4-20 18-30 34-30s30 10 34 30z" fill="#5b3a62"/></svg>',
)}`;

export default function Profile() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        {/* The name is beside the picture, so the picture itself says nothing more. */}
        <Avatar size="lg">
          <AvatarImage src={photo} alt="" />
          <AvatarFallback>AR</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-md font-medium text-neutral">Ana Rusu</span>
          <span className="text-sm text-neutral-muted">ana@example.com</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          <AvatarFallback>IC</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-md font-medium text-neutral">Ion Ceban</span>
          <span className="text-sm text-neutral-muted">ion@example.com</span>
        </div>
      </div>
    </div>
  );
}
