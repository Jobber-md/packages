'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@jobber-space/components/code-block';
import { useCopy } from '@jobber-space/components/copy';

// An invented webhook's body, long enough to scroll once the block is capped.
const payload = JSON.stringify(
  {
    event: 'order.paid',
    id: 'evt_7f3a9c2e41d84b6f',
    created: '2026-12-04T09:30:12Z',
    data: {
      order: { id: 'ord_51c0e8', total: 6800, currency: 'EUR' },
      customer: { name: 'Ana Rusu', email: 'ana@example.com' },
      items: [
        { name: 'Team plan, 5 places', amount: 6000 },
        { name: 'Extra storage, 50 GB', amount: 800 },
      ],
    },
  },
  null,
  2,
);

export default function FileName() {
  const { copied, copy } = useCopy();

  return (
    <CodeBlock className="w-full max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>order-paid.json</CodeBlockTitle>
        <CodeBlockActions>
          <Button
            variant="ghost"
            tone="neutral"
            size="sm"
            aria-label="Copy order-paid.json"
            onClick={() => copy(payload)}
          >
            {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
          </Button>
        </CodeBlockActions>
      </CodeBlockHeader>
      {/* Capped, the text scrolls, and its name is what a screen reader hears on focus. */}
      <CodeBlockContent maxHeight="9rem" aria-label="order-paid.json">
        {payload}
      </CodeBlockContent>
      <CodeBlockFooter>Sent to https://example.com/hooks at 09:30</CodeBlockFooter>
    </CodeBlock>
  );
}
