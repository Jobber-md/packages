'use client';

import { CodeBlock, CodeBlockActions, CodeBlockContent } from '@jobber-space/components/code-block';
import { CopyButton } from '@jobber-space/components/copy-button';

const command = 'npx @example/cli login --token YOUR_TEST_TOKEN';

export default function Command() {
  return (
    <CodeBlock className="w-full max-w-lg">
      <CodeBlockActions>
        <CopyButton text={command} aria-label="Copy the command" />
      </CodeBlockActions>
      <CodeBlockContent>{command}</CodeBlockContent>
    </CodeBlock>
  );
}
