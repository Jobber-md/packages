'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import { CodeBlock, CodeBlockActions, CodeBlockContent } from '@jobber-space/components/code-block';
import { useCopy } from '@jobber-space/components/copy';

const command = 'npx @example/cli login --token YOUR_TEST_TOKEN';

export default function Command() {
  const { copied, copy } = useCopy();

  return (
    <CodeBlock className="w-full max-w-lg">
      <CodeBlockActions>
        <Button
          variant="ghost"
          tone="neutral"
          size="sm"
          aria-label="Copy the command"
          onClick={() => copy(command)}
        >
          {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
        </Button>
      </CodeBlockActions>
      <CodeBlockContent>{command}</CodeBlockContent>
    </CodeBlock>
  );
}
