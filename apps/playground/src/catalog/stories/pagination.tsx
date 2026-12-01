import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from '@jobber-space/components/pagination';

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
  imports:
    'Pagination, PaginationEllipsis, PaginationItem, PaginationLink, PaginationList, PaginationNext, PaginationPrevious',
  controls,
  matrix: ['pageCount'],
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
    >
      <PaginationList>
        {({ items }) => (
          <>
            <PaginationItem>
              <PaginationPrevious>Previous</PaginationPrevious>
            </PaginationItem>
            {items.map((item) => (
              <PaginationItem key={item}>
                {typeof item === 'number' ? <PaginationLink page={item} /> : <PaginationEllipsis />}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext>Next</PaginationNext>
            </PaginationItem>
          </>
        )}
      </PaginationList>
    </Pagination>
  ),
  code: (values) =>
    `<Pagination aria-label="Pages" page={page} onPageChange={setPage} pageCount={${values.pageCount}}${values.siblings === '1' ? '' : ` siblings={${values.siblings}}`}${values.disabled ? ' disabled' : ''}>\n  <PaginationList>\n    {({ items }) => (\n      <>\n        <PaginationItem><PaginationPrevious>Previous</PaginationPrevious></PaginationItem>\n        {items.map((item) => (\n          <PaginationItem key={item}>\n            {typeof item === 'number' ? <PaginationLink page={item} /> : <PaginationEllipsis />}\n          </PaginationItem>\n        ))}\n        <PaginationItem><PaginationNext>Next</PaginationNext></PaginationItem>\n      </>\n    )}\n  </PaginationList>\n</Pagination>`,
});
