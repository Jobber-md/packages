'use client';

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@jobber-space/components/code-block';
import { CopyButton } from '@jobber-space/components/copy-button';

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
  return (
    <CodeBlock className="w-full max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>order-paid.json</CodeBlockTitle>
        <CodeBlockActions>
          <CopyButton text={payload} aria-label="Copy order-paid.json" />
        </CodeBlockActions>
      </CodeBlockHeader>
      {/* Capped, the text scrolls, and its name is what a screen reader hears on focus. */}
      <CodeBlockContent maxHeight="sm" aria-label="order-paid.json">
        {payload}
      </CodeBlockContent>
      <CodeBlockFooter>Sent to https://example.com/hooks at 09:30</CodeBlockFooter>
    </CodeBlock>
  );
}
