'use client';

import { SkipNav } from '@jobber-space/components/skip-nav';
import { TextLink } from '@jobber-space/components/text-link';

const links = ['Dashboard', 'Invoices', 'Customers', 'Settings'];

export default function AppLayout() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4 text-md text-neutral">
      {/* First in the page, so it is the first stop for Tab. */}
      <SkipNav href="#content" />
      <nav aria-label="Main" className="flex gap-4 border-b border-neutral pb-3">
        {links.map((link) => (
          <TextLink key={link} href={`#${link.toLowerCase()}`} underline="hover">
            {link}
          </TextLink>
        ))}
      </nav>
      {/* tabIndex -1 lets the link put the focus here, so the next Tab goes on from the content. */}
      <div id="content" tabIndex={-1} className="outline-none">
        <h2 className="text-lg font-semibold">Invoices</h2>
        <p className="text-neutral-muted">12 invoices waiting to be paid.</p>
      </div>
    </div>
  );
}
