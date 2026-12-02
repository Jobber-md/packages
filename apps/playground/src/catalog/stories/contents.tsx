import { Contents, ContentsLink, ContentsTitle } from '@jobber-space/components/contents';

import { boolean } from '../controls';
import { defineStory } from '../story';

const controls = {
  title: boolean(true),
  nested: boolean(true),
};

const sections = [
  { id: 'contents-demo-start', level: 2, text: 'Getting started' },
  { id: 'contents-demo-install', level: 3, text: 'Install' },
  { id: 'contents-demo-configure', level: 3, text: 'Configure' },
  { id: 'contents-demo-usage', level: 2, text: 'Usage' },
  { id: 'contents-demo-themes', level: 2, text: 'Themes' },
  { id: 'contents-demo-dark', level: 3, text: 'Dark mode' },
  { id: 'contents-demo-questions', level: 2, text: 'Questions' },
] as const;

const paragraph =
  'An invented article, long enough to scroll: each section says a little about its heading, so the contents beside it have something to follow as you read.';

export const contentsStory = defineStory({
  slug: 'contents',
  name: 'Contents',
  category: 'navigation',
  about: "A page's contents: a link to each heading, the one being read marked as you scroll",
  module: '@jobber-space/components/contents',
  imports: 'Contents, ContentsLink, ContentsTitle',
  controls,
  render: ({ title, nested }) => {
    const shown = nested ? sections : sections.filter((section) => section.level === 2);

    return (
      <div className="flex w-full max-w-3xl flex-col gap-6 sm:flex-row">
        <article className="h-72 min-w-0 flex-1 overflow-y-auto rounded-md border border-neutral bg-surface p-5 text-body text-neutral">
          {sections.map((section) => {
            const Heading = section.level === 2 ? 'h2' : 'h3';

            return (
              <section key={section.id} className="flex flex-col gap-2 pb-6">
                <Heading
                  id={section.id}
                  className={section.level === 2 ? 'text-heading-3' : 'text-md font-semibold'}
                >
                  {section.text}
                </Heading>
                <p className="text-neutral-muted">{paragraph}</p>
                <p className="text-neutral-muted">{paragraph}</p>
              </section>
            );
          })}
        </article>

        <Contents
          className="w-48 shrink-0"
          {...(title ? { 'aria-labelledby': 'contents-demo-title' } : { 'aria-label': 'Contents' })}
        >
          {title ? <ContentsTitle id="contents-demo-title">On this page</ContentsTitle> : null}
          {shown.map((section) => (
            <ContentsLink key={section.id} href={`#${section.id}`} level={section.level}>
              {section.text}
            </ContentsLink>
          ))}
        </Contents>
      </div>
    );
  },
  code: ({ title, nested }) =>
    [
      title
        ? '<Contents aria-labelledby="contents-title">\n  <ContentsTitle id="contents-title">On this page</ContentsTitle>'
        : '<Contents aria-label="Contents">',
      '  <ContentsLink href="#start">Getting started</ContentsLink>',
      ...(nested ? ['  <ContentsLink href="#install" level={3}>Install</ContentsLink>'] : []),
      '  <ContentsLink href="#usage">Usage</ContentsLink>',
      '</Contents>',
    ].join('\n'),
});
