import { SlashIcon } from 'lucide-react';
import { Fragment } from 'react';

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@jobber-space/components/breadcrumb';
import { Menu, MenuContent, MenuLinkItem, MenuTrigger } from '@jobber-space/components/menu';

import { boolean, options } from '../controls';
import { defineStory } from '../story';

const controls = {
  depth: options(['3', '2', '4']),
  long: boolean(),
  separator: options(['chevron', 'slash']),
  collapse: boolean(),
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
    'Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator',
  controls,
  render: ({ depth, long: isLong, separator, collapse }) => {
    const all = (isLong ? long : short).slice(-Number(depth));
    // Collapsed: the first page, the ones between in a menu, the last two.
    const hidden = collapse && all.length > 3 ? all.slice(1, -2) : [];
    const names = hidden.length > 0 ? [all[0] ?? '', '…', ...all.slice(-2)] : all;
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
                {name === '…' ? (
                  <Menu>
                    <MenuTrigger
                      aria-label="More pages"
                      // A function, so the button visibly gets its name (and the linter sees it).
                      render={(props) => (
                        <BreadcrumbEllipsis
                          render={<button type="button" aria-label="More pages" />}
                          {...props}
                        />
                      )}
                    />
                    <MenuContent>
                      {hidden.map((page) => (
                        <MenuLinkItem
                          key={page}
                          // The item's text is the link's: the part puts it in.
                          // oxlint-disable-next-line jsx-a11y/control-has-associated-label
                          render={<a href={`?page=${encodeURIComponent(page)}`} />}
                        >
                          {page}
                        </MenuLinkItem>
                      ))}
                    </MenuContent>
                  </Menu>
                ) : index === last ? (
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
