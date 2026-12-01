import { StarIcon } from 'lucide-react';

import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import { LinkOverlay, LinkOverlayLink } from '@jobber-space/components/link-overlay';
import { linkOverlayStyles } from '@jobber-space/components/link-overlay/styles';
import {
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableHead,
  TableHeader,
  TableRow,
} from '@jobber-space/components/table';
import { toast } from '@jobber-space/components/toast';

import { variantsOf } from '../controls';
import { defineStory } from '../story';

const controls = {
  ...variantsOf(linkOverlayStyles, ['focus']),
};

const course = { id: 'returns', title: 'Returns and refunds for the electronics client' };

const courses = [
  { id: 'returns', title: 'Returns and refunds', steps: '3 of 8 steps' },
  { id: 'telesales', title: 'Telesales: up-sell scripts', steps: '8 of 8 steps' },
  { id: 'retention', title: 'Retention calls', steps: '0 of 5 steps' },
];

const code = {
  card: `<LinkOverlay render={<article />} className="flex flex-col gap-2 rounded-lg border p-4">\n  <h3>\n    <LinkOverlayLink href="/courses/returns">Returns and refunds…</LinkOverlayLink>\n  </h3>\n  <p>3 of 8 steps</p>\n  <Button variant="ghost" tone="neutral" size="sm">Star</Button>\n</LinkOverlay>`,
  row: `<ul className="rounded-lg border">\n  <LinkOverlay render={<li />} className="flex justify-between px-4 py-3">\n    <LinkOverlayLink href="/courses/returns" focus="row">Returns and refunds</LinkOverlayLink>\n    <span>3 of 8 steps</span>\n  </LinkOverlay>\n  …\n</ul>`,
  text: `<TableRow>\n  <TableCell>\n    <LinkOverlayLink href="/courses/returns" focus="text">Returns and refunds</LinkOverlayLink>\n  </TableCell>\n  <TableCell>3 of 8 steps</TableCell>\n</TableRow>`,
};

export const linkOverlayStory = defineStory({
  slug: 'link-overlay',
  name: 'LinkOverlay',
  category: 'layout',
  about: 'A card or a row that opens a page wherever it’s pressed, its buttons still their own',
  module: '@jobber-space/components/link-overlay',
  imports: 'LinkOverlay, LinkOverlayLink',
  controls,
  matrix: ['focus'],
  render: ({ focus }) => {
    if (focus === 'card') {
      return (
        <LinkOverlay
          render={<article />}
          className="flex w-80 flex-col gap-2 rounded-lg border border-neutral bg-surface p-4 transition-colors duration-fast ease-out hover:border-control-hover"
        >
          <h3 className="text-md font-medium text-neutral">
            <LinkOverlayLink href={`#${course.id}`} focus="card" className="line-clamp-2">
              {course.title}
            </LinkOverlayLink>
          </h3>
          <p className="text-sm text-neutral-muted">3 of 8 steps</p>
          <div className="flex items-center justify-between gap-2">
            <Badge tone="neutral">Mandatory</Badge>
            <Button
              variant="ghost"
              tone="neutral"
              size="sm"
              onClick={() => toast.success('Starred: the card didn’t open')}
            >
              <StarIcon aria-hidden />
              Star
            </Button>
          </div>
        </LinkOverlay>
      );
    }

    if (focus === 'row') {
      return (
        <ul className="flex w-96 flex-col rounded-lg border border-neutral bg-surface">
          {courses.map((item) => (
            <LinkOverlay
              key={item.id}
              render={<li />}
              className="flex items-center justify-between gap-3 border-b border-neutral px-4 py-3 last:border-b-0 hover:bg-neutral-subtle-hover"
            >
              <LinkOverlayLink
                href={`#row-${item.id}`}
                focus="row"
                className="min-w-0 truncate text-md font-medium text-neutral"
              >
                {item.title}
              </LinkOverlayLink>
              <span className="shrink-0 text-sm text-neutral-muted">{item.steps}</span>
            </LinkOverlay>
          ))}
        </ul>
      );
    }

    return (
      <TableFrame className="w-96">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Course</TableHead>
              <TableHead>Progress</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <LinkOverlayLink
                    href={`#table-${item.id}`}
                    focus="text"
                    className="font-medium text-neutral"
                  >
                    {item.title}
                  </LinkOverlayLink>
                </TableCell>
                <TableCell>{item.steps}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableFrame>
    );
  },
  code: (values) => code[values.focus],
});
