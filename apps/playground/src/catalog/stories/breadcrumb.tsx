import { SlashIcon } from 'lucide-react';
import { Fragment } from 'react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@jobber-space/components/breadcrumb';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  depth: options(['3', '2', '4']),
  long: boolean(),
  separator: options(['chevron', 'slash']),
};

const short = ['Knowledge base', 'Customer care', 'Scripts', 'Order intake'];

const long = [
  'Knowledge base',
  'Complaint handling on the first line, with the escalation rules of 2026',
  'Scripts for the hotline and the chat',
  'Order intake by phone: the script, the questions and what to say when the client hesitates',
];

export const breadcrumbStory = defineStory({
  slug: 'breadcrumb',
  name: 'Breadcrumb',
  category: 'navigation',
  about: 'The path to the page: its ancestors as links, the page itself last; long names are cut',
  module: '@jobber-space/components/breadcrumb',
  imports:
    'Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator',
  controls,
  matrix: ['depth'],
  render: ({ depth, long: isLong, separator }) => {
    const names = (isLong ? long : short).slice(-Number(depth));
    const last = names.length - 1;

    return (
      <Breadcrumb aria-label="Path" className="w-full max-w-lg">
        <BreadcrumbList>
          {names.map((name, index) => (
            <Fragment key={name}>
              {index > 0 && (
                <BreadcrumbSeparator>
                  {separator === 'slash' ? <SlashIcon /> : null}
                </BreadcrumbSeparator>
              )}
              <BreadcrumbItem>
                {index === last ? (
                  <BreadcrumbPage>{name}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href="#">{name}</BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    );
  },
  code: (values) => {
    const separator =
      values.separator === 'slash'
        ? '  <BreadcrumbSeparator>\n      <SlashIcon />\n    </BreadcrumbSeparator>'
        : '  <BreadcrumbSeparator />';
    const names = (values.long ? long : short).slice(-Number(values.depth));
    const items = names.map((name, index) =>
      index === names.length - 1
        ? `    <BreadcrumbItem>\n      <BreadcrumbPage>${name}</BreadcrumbPage>\n    </BreadcrumbItem>`
        : `    <BreadcrumbItem>\n      <BreadcrumbLink href="…">${name}</BreadcrumbLink>\n    </BreadcrumbItem>`,
    );

    return `<Breadcrumb aria-label="Path">\n  <BreadcrumbList>\n${items.join(`\n  ${separator}\n`)}\n  </BreadcrumbList>\n</Breadcrumb>`;
  },
});
