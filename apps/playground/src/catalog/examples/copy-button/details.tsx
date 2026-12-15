'use client';

import { CopyButton } from '@jobber-space/components/copy-button';

const details = [
  { term: 'Email', value: 'ana@example.com', label: 'Copy the email' },
  { term: 'Invoice', value: 'INV-2041', label: 'Copy the invoice number' },
];

export default function Details() {
  return (
    <dl className="grid w-80 grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 text-md">
      {details.map((detail) => (
        <div key={detail.term} className="contents">
          <dt className="text-neutral-muted">{detail.term}</dt>
          <dd className="font-mono text-neutral">{detail.value}</dd>
          <dd>
            <CopyButton text={detail.value} aria-label={detail.label} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
