'use client';

import { PencilIcon } from 'lucide-react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@jobber-space/components/breadcrumb';
import { Button } from '@jobber-space/components/button';

export default function PageHeader() {
  return (
    <header className="flex w-full max-w-2xl flex-col gap-2">
      <Breadcrumb aria-label="Path">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Customers</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Northwind Bakery</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Invoice INV-1042</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-heading-2">Invoice INV-1042</h2>
        <Button variant="outline" tone="neutral">
          <PencilIcon aria-hidden />
          Edit
        </Button>
      </div>
    </header>
  );
}
