import { PageAside, PageColumns, PageMain } from '@jobber-space/components/page-columns';
import { cn } from '@jobber-space/components/utils';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  width: options(['60rem', '36rem']),
  aside: boolean(true),
};

const main = ['Next step', 'Review', 'Courses (later on a phone)'];

const aside = ['Deadlines', 'Facts', 'Knowledge base (later on a phone)'];

export const pageColumnsStory = defineStory({
  slug: 'page-columns',
  name: 'PageColumns',
  category: 'layout',
  about: 'A page in two columns once its content column is 50rem wide, one below that',
  module: '@jobber-space/components/page-columns',
  imports: 'PageAside, PageColumns, PageMain',
  controls,
  matrix: ['width'],
  render: ({ width, aside: hasAside }) => (
    // The columns follow the nearest container, the app shell's content column: here a box
    // of the chosen width, its edge draggable (resize), in a scroller so it fits the stage.
    <div className="w-full overflow-x-auto">
      <div
        className="@container min-w-72 resize-x overflow-hidden rounded-lg border border-dashed border-neutral p-4"
        style={{ width }}
      >
        <PageColumns>
          <PageMain>
            {main.map((name, index) => (
              <div
                key={name}
                className={cn(
                  'rounded-lg bg-primary-subtle p-4 text-sm',
                  index === main.length - 1 && 'order-1 @columns:order-none',
                )}
              >
                {name}
              </div>
            ))}
          </PageMain>
          <PageAside>
            {hasAside &&
              aside.map((name, index) => (
                <div
                  key={name}
                  className={cn(
                    'rounded-lg bg-neutral-subtle p-4 text-sm',
                    index === aside.length - 1 && 'order-1 @columns:order-none',
                  )}
                >
                  {name}
                </div>
              ))}
          </PageAside>
        </PageColumns>
      </div>
    </div>
  ),
  code: (values) =>
    `<PageColumns>\n  <PageMain>\n    <NextStep />\n    <Review />\n    <Courses className="order-1 @columns:order-none" />\n  </PageMain>\n  <PageAside>${values.aside ? '\n    <Deadlines />\n    <Facts />\n    <KnowledgeBase className="order-1 @columns:order-none" />\n  ' : ''}</PageAside>\n</PageColumns>`,
});
