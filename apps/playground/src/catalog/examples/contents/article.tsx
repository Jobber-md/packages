'use client';

import { Contents, ContentsLink, ContentsTitle } from '@jobber-space/components/contents';

// An invented help article; the ids start with the example's, so they're unique on the page.
const sections = [
  { id: 'article-orders', level: 2, title: 'Placing an order' },
  { id: 'article-payment', level: 3, title: 'Paying by card' },
  { id: 'article-invoice', level: 3, title: 'Paying by invoice' },
  { id: 'article-delivery', level: 2, title: 'Delivery' },
  { id: 'article-returns', level: 2, title: 'Returns' },
] as const;

const text =
  'An invented paragraph about this part of ordering from the shop, long enough that the article scrolls and the contents beside it follow along as you read.';

export default function Article() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-6 sm:flex-row">
      {/* The article scrolls in its own box here; on a page it would be the window. */}
      <article className="h-72 min-w-0 flex-1 overflow-y-auto rounded-md border border-neutral bg-surface p-5">
        {sections.map((section) => {
          const Heading = section.level === 2 ? 'h2' : 'h3';

          return (
            <section key={section.id} className="flex flex-col gap-2 pb-6">
              <Heading
                id={section.id}
                className={section.level === 2 ? 'text-heading-3' : 'text-md font-semibold'}
              >
                {section.title}
              </Heading>
              <p className="text-md text-neutral-muted">{text}</p>
              <p className="text-md text-neutral-muted">{text}</p>
            </section>
          );
        })}
      </article>

      <Contents aria-labelledby="article-contents-title" className="w-44 shrink-0">
        <ContentsTitle id="article-contents-title">On this page</ContentsTitle>
        {sections.map((section) => (
          <ContentsLink key={section.id} href={`#${section.id}`} level={section.level}>
            {section.title}
          </ContentsLink>
        ))}
      </Contents>
    </div>
  );
}
