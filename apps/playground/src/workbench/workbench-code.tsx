'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@jobber-space/components/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@jobber-space/components/tooltip';

import { highlighter, tokenClasses } from './highlighter';

/** A block of code, coloured by its tokens, with a button that copies it. */
export function WorkbenchCode({ label, code }: { label: string; code: string }) {
  const [copied, setCopied] = useState(false);
  const { tokens } = highlighter.tokenize(code, { lang: 'tsx' });

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="relative rounded-xl border border-neutral bg-surface-muted">
      <pre className="overflow-x-auto p-4 pr-14 font-mono text-sm leading-relaxed text-neutral">
        <code>
          {tokens.map((token, index) => {
            const className = token.className && tokenClasses[token.className];

            // The tokens are the code cut in order and never reorder, so the index is their key.
            return className ? (
              <span key={index} className={className}>
                {token.value}
              </span>
            ) : (
              token.value
            );
          })}
        </code>
      </pre>
      <div className="absolute top-2 right-2">
        <Tooltip type="label">
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                tone="neutral"
                aria-label={copied ? 'Copied' : `Copy ${label}`}
                size="sm"
                onClick={copy}
              />
            }
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </TooltipTrigger>
          <TooltipContent>{copied ? 'Copied' : `Copy ${label}`}</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
