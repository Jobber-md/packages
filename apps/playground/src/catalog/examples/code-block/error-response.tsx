'use client';

import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@jobber-space/components/code-block';

const response = JSON.stringify(
  {
    status: 422,
    title: 'The request has invalid fields',
    errors: { email: ['Enter a full email address.'] },
  },
  null,
  2,
);

export default function ErrorResponse() {
  return (
    <CodeBlock tone="danger" className="w-full max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>Response</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent>{response}</CodeBlockContent>
    </CodeBlock>
  );
}
