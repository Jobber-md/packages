'use client';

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

// The folders between the first and the last two, which the trail leaves out.
const hidden = ['Marketing', 'Campaigns', 'Spring 2027'];

export default function Collapsed() {
  return (
    <Breadcrumb aria-label="Path" className="w-full max-w-xl">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Files</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <Menu>
            <MenuTrigger
              aria-label="More folders"
              // A function, so the button visibly gets its name.
              render={(props) => (
                <BreadcrumbEllipsis
                  render={<button type="button" aria-label="More folders" />}
                  {...props}
                />
              )}
            />
            <MenuContent>
              {hidden.map((folder) => (
                <MenuLinkItem
                  key={folder}
                  // The item's text is the link's: the part puts it in.
                  // oxlint-disable-next-line jsx-a11y/control-has-associated-label
                  render={<a href={`?folder=${encodeURIComponent(folder)}`} />}
                >
                  {folder}
                </MenuLinkItem>
              ))}
            </MenuContent>
          </Menu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Social posts</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Launch announcement, final draft for review</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
