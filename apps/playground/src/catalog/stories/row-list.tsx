import { ClipboardListIcon, MinusCircleIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Avatar, AvatarFallback } from '@jobber-space/components/avatar';
import { Badge } from '@jobber-space/components/badge';
import { Button } from '@jobber-space/components/button';
import { Card, CardContent } from '@jobber-space/components/card';
import { IconTile } from '@jobber-space/components/icon-tile';
import { LinkOverlayLink } from '@jobber-space/components/link-overlay';
import {
  Row,
  RowBody,
  RowEnd,
  RowList,
  RowMedia,
  RowMeta,
  RowTitle,
} from '@jobber-space/components/row-list';
import { themeVariants } from '@jobber-space/components/variants';

import { attributes, boolean, given, look, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  variant: look(themeVariants['row-list'].variant),
  content: options(['tests', 'people']),
  links: boolean(true),
};

const tests = [
  {
    title: 'Returns and exchanges',
    due: 'Due 3 December',
    attempts: '1 of 3 attempts',
    passed: true,
  },
  { title: 'Objection handling', due: 'Due 5 December', attempts: 'Not started', passed: false },
  {
    title: 'Personal data on a call: what you may ask and what you may not',
    due: 'Due 12 December',
    attempts: '2 of 3 attempts',
    passed: false,
  },
];

const people = [
  { initials: 'AP', name: 'Ana Popescu', meta: 'Support · 2 days ago' },
  { initials: 'IC', name: 'Ion Ceban', meta: 'Sales · a week ago' },
  { initials: 'MR', name: 'Maria Rusu', meta: 'Retention · in October' },
];

function Title({ links, children }: { links: boolean; children: ReactNode }) {
  return (
    <RowTitle>
      {links ? (
        <LinkOverlayLink variant="row" href="#">
          {children}
        </LinkOverlayLink>
      ) : (
        children
      )}
    </RowTitle>
  );
}

export const rowListStory = defineStory({
  slug: 'row-list',
  name: 'RowList',
  category: 'data',
  about:
    'A list of tests, materials or people: media, a title with facts under it, a badge or an action at the end',
  module: '@jobber-space/components/row-list',
  imports: 'Row, RowBody, RowEnd, RowList, RowMedia, RowMeta, RowTitle',
  controls,
  render: ({ variant, content, links }) => {
    const list = (
      <RowList variant={given(variant)}>
        {content === 'tests'
          ? tests.map((test) => (
              <Row key={test.title}>
                <RowMedia>
                  <IconTile size="sm" variant="soft" tone="primary">
                    <ClipboardListIcon />
                  </IconTile>
                </RowMedia>
                <RowBody>
                  <Title links={links}>{test.title}</Title>
                  <RowMeta>
                    <span>{test.due}</span>
                    <span>{test.attempts}</span>
                  </RowMeta>
                </RowBody>
                <RowEnd>
                  <Badge tone={test.passed ? 'success' : 'neutral'}>
                    {test.passed ? 'Passed' : 'To do'}
                  </Badge>
                </RowEnd>
              </Row>
            ))
          : people.map((person) => (
              <Row key={person.name}>
                <RowMedia>
                  <Avatar size="sm">
                    <AvatarFallback>{person.initials}</AvatarFallback>
                  </Avatar>
                </RowMedia>
                <RowBody>
                  <Title links={links}>{person.name}</Title>
                  <RowMeta>{person.meta}</RowMeta>
                </RowBody>
                <RowEnd>
                  <Button
                    tone="neutral"
                    size="sm"
                    variant="ghost"
                    aria-label={`Remove ${person.name}`}
                  >
                    <MinusCircleIcon />
                  </Button>
                </RowEnd>
              </Row>
            ))}
      </RowList>
    );

    // `plain` sits on a card's padding, `divided` reaches the edges of a flush card.
    return variant === 'divided' ? (
      <Card size="flush" className="w-96">
        {list}
      </Card>
    ) : (
      <Card className="w-96">
        <CardContent>{list}</CardContent>
      </Card>
    );
  },
  code: (values) => {
    const title = values.links
      ? `<RowTitle>\n      <LinkOverlayLink variant="row" href="/tests/returns">Returns and exchanges</LinkOverlayLink>\n    </RowTitle>`
      : '<RowTitle>Returns and exchanges</RowTitle>';

    const row =
      values.content === 'tests'
        ? `  <Row>\n    <RowMedia>\n      <IconTile size="sm" variant="soft" tone="primary"><ClipboardListIcon /></IconTile>\n    </RowMedia>\n    <RowBody>\n      ${title.replaceAll('\n', '\n  ')}\n      <RowMeta>\n        <span>Due 3 December</span>\n        <span>1 of 3 attempts</span>\n      </RowMeta>\n    </RowBody>\n    <RowEnd>\n      <Badge tone="success">Passed</Badge>\n    </RowEnd>\n  </Row>`
        : `  <Row>\n    <RowMedia>\n      <Avatar size="sm"><AvatarFallback>AP</AvatarFallback></Avatar>\n    </RowMedia>\n    <RowBody>\n      ${title.replaceAll('Returns and exchanges', 'Ana Popescu').replace('/tests/returns', '/people/ana').replaceAll('\n', '\n  ')}\n      <RowMeta>Support · 2 days ago</RowMeta>\n    </RowBody>\n    <RowEnd>\n      <Button variant="ghost" tone="neutral" size="sm" aria-label="Remove Ana Popescu"><MinusCircleIcon /></Button>\n    </RowEnd>\n  </Row>`;

    const list = `<RowList${attributes(controls, values, ['variant'])}>\n${row}\n  …\n</RowList>`;

    return values.variant === 'divided'
      ? `<Card size="flush">\n${list.replaceAll(/^/gm, '  ')}\n</Card>`
      : `<Card>\n  <CardContent>\n${list.replaceAll(/^/gm, '    ')}\n  </CardContent>\n</Card>`;
  },
});
