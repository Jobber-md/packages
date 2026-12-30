'use client';

import { CopyButton } from '#/components/copy-button';

import { highlighter, tokenClasses } from './highlighter';

/** A block of code, coloured by its tokens, with a button that copies it. */
export function WorkbenchCode({ label, code }: { label: string; code: string }) {
  const { tokens } = highlighter.tokenize(code, { lang: 'tsx' });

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
      <div className="absolute top-2 right-2 rounded-md bg-surface-muted">
        <CopyButton text={code} label={`Copy ${label}`} />
      </div>
    </div>
  );
}
