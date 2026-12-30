import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@jobber-space/components/code-block';
import { themeVariants } from '@jobber-space/components/variants';

import { CopyButton } from '#/components/copy-button';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  tone: options(themeVariants.tone, 'neutral'),
  maxHeight: options(['none', '9rem', '16rem', '24rem'], 'none'),
  wrap: boolean(true),
  text: options(['payload', 'command']),
  header: boolean(true),
  footer: boolean(false),
};

/* An invented webhook's payload: long enough to scroll once capped, one long line to wrap. */
const payload = JSON.stringify(
  {
    event: 'call.completed',
    id: 'evt_7f3a9c2e41d84b6f',
    created: '2026-12-04T09:30:12Z',
    data: {
      call: { id: 'call_51c0e8', direction: 'outbound', duration: 184, outcome: 'reached' },
      contact: { name: 'Ana Rusu', email: 'ana@example.com', phone: '+37369123456' },
      summary:
        'The contact confirmed the appointment for Tuesday morning and asked for the address to be sent by email.',
      tags: ['confirmed', 'follow-up', 'email'],
    },
  },
  null,
  2,
);

const command =
  'curl -X POST https://api.example.com/v1/webhooks/test -H "Authorization: Bearer YOUR_TEST_KEY"';

export const codeBlockStory = defineStory({
  slug: 'code-block',
  name: 'CodeBlock',
  category: 'display',
  about:
    'Text shown as it is, in a mono face: a payload, a response, a command, with a copy button',
  module: '@jobber-space/components/code-block',
  imports:
    'CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockFooter, CodeBlockHeader, CodeBlockTitle',
  controls,
  render: ({ tone, maxHeight, wrap, text, header, footer }) => {
    const value = text === 'payload' ? payload : command;
    const copy = <CopyButton text={value} label={`Copy the ${text}`} />;

    return (
      <CodeBlock tone={tone} className="w-full max-w-lg">
        {header ? (
          <CodeBlockHeader>
            <CodeBlockTitle>{text === 'payload' ? 'Payload' : 'Command'}</CodeBlockTitle>
            <CodeBlockActions>{copy}</CodeBlockActions>
          </CodeBlockHeader>
        ) : (
          <CodeBlockActions>{copy}</CodeBlockActions>
        )}
        <CodeBlockContent
          maxHeight={maxHeight === 'none' ? undefined : maxHeight}
          wrap={wrap}
          aria-label={text === 'payload' ? 'Payload' : 'Command'}
        >
          {value}
        </CodeBlockContent>
        {footer ? <CodeBlockFooter>{value.length} characters</CodeBlockFooter> : null}
      </CodeBlock>
    );
  },
  code: (values) => {
    const actions =
      '<CodeBlockActions>\n    <Button variant="ghost" tone="neutral" size="sm" aria-label="Copy the payload" onClick={() => copy(payload)}>\n      {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}\n    </Button>\n  </CodeBlockActions>';
    const head = values.header
      ? `  <CodeBlockHeader>\n    <CodeBlockTitle>Payload</CodeBlockTitle>\n    ${actions.replaceAll('\n', '\n  ')}\n  </CodeBlockHeader>`
      : `  ${actions}`;
    const content = `<CodeBlockContent${values.maxHeight === 'none' ? '' : ` maxHeight="${values.maxHeight}"`}${values.wrap ? '' : ' wrap={false}'} aria-label="Payload">{payload}</CodeBlockContent>`;

    return `<CodeBlock${values.tone === 'neutral' ? '' : ` tone="${values.tone}"`}>\n${head}\n  ${content}${values.footer ? '\n  <CodeBlockFooter>{payload.length} characters</CodeBlockFooter>' : ''}\n</CodeBlock>`;
  },
});
