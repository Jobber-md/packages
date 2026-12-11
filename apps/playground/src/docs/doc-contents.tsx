import { Contents, ContentsLink, ContentsTitle } from '@jobber-space/components/contents';

import type { DocHeading } from './headings';

/**
 * The contents beside a component's document: the playground at the top of the page, then the
 * document's headings, the one being read marked as the page scrolls. The line a heading counts
 * as reached at sits below the bar over the page (56 px) by the kit's own 32 px.
 */
export function DocContents({ headings }: { headings: readonly DocHeading[] }) {
  return (
    <aside className="sticky top-24 hidden max-h-[calc(100dvh-6rem)] w-48 shrink-0 self-start overflow-y-auto xl:block">
      <Contents offset={88} aria-labelledby="doc-contents-title">
        <ContentsTitle id="doc-contents-title">On this page</ContentsTitle>
        <ContentsLink href="#playground">Playground</ContentsLink>
        {headings.map((heading) => (
          <ContentsLink key={heading.id} href={`#${heading.id}`} level={heading.level}>
            {heading.text}
          </ContentsLink>
        ))}
      </Contents>
    </aside>
  );
}
