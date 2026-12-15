'use client';

import { BellIcon, CreditCardIcon, ShieldCheckIcon } from 'lucide-react';

import { IconTile } from '@jobber-space/components/icon-tile';

const sections = [
  {
    href: '#notifications',
    icon: BellIcon,
    title: 'Notifications',
    description: 'What we email you about, and how often.',
  },
  {
    href: '#security',
    icon: ShieldCheckIcon,
    title: 'Security',
    description: 'Your password and two-step sign-in.',
  },
  {
    href: '#billing',
    icon: CreditCardIcon,
    title: 'Billing',
    description: 'Your plan, invoices and card.',
  },
];

export default function SettingsRows() {
  return (
    <ul className="flex w-96 max-w-full flex-col gap-1">
      {sections.map((section) => (
        <li key={section.href}>
          <a
            href={section.href}
            className="flex items-center gap-3 rounded-md p-2 hover:bg-neutral-subtle-hover"
          >
            {/* The title says what the row is: the icon is there for the eye to find it. */}
            <IconTile>
              <section.icon aria-hidden />
            </IconTile>
            <span className="flex flex-col">
              <span className="text-md font-medium text-neutral">{section.title}</span>
              <span className="text-sm text-neutral-muted">{section.description}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
