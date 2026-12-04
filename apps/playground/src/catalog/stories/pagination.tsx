import { Pagination } from '@jobber-space/components/pagination';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  pageCount: options(['12', '5', '40']),
  siblings: options(['1', '2']),
  disabled: boolean(),
};

export const paginationStory = defineStory({
  slug: 'pagination',
  name: 'Pagination',
  category: 'navigation',
  about:
    'Page links: the first and last, the current one’s neighbours and gaps, always as many places, Back and Next',
  module: '@jobber-space/components/pagination',
  imports: 'Pagination',
  controls,
  render: ({ pageCount, siblings, disabled }) => (
    // Without `getHref` the parts are buttons and the page is its own state; a new count starts over.
    <Pagination
      key={pageCount}
      aria-label="Pages"
      pageCount={Number(pageCount)}
      defaultPage={Math.min(4, Number(pageCount))}
      siblings={Number(siblings)}
      disabled={disabled}
      className="w-auto"
    />
  ),
  code: (values) =>
    `<Pagination aria-label="Pages" page={page} onPageChange={setPage} pageCount={${values.pageCount}}${values.siblings === '1' ? '' : ` siblings={${values.siblings}}`}${values.disabled ? ' disabled' : ''} />`,
});
