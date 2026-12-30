'use client';

import { FileTextIcon, PlusIcon } from 'lucide-react';

import { Button } from '@jobber-space/components/button';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@jobber-space/components/empty';
import { IconTile } from '@jobber-space/components/icon-tile';
import {
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableHead,
  TableHeader,
  TableRow,
} from '@jobber-space/components/table';

// No invoices yet: a new account's first visit.
const invoices: { number: string; customer: string; amount: string }[] = [];

export default function EmptyTable() {
  return (
    <TableFrame className="w-full max-w-2xl">
      {invoices.length === 0 ? (
        // The empty state takes the table's place inside its frame, not a frame of its own.
        <Empty>
          <IconTile variant="soft" tone="primary" size="lg" className="rounded-full">
            <FileTextIcon aria-hidden />
          </IconTile>
          <EmptyHeader>
            <EmptyTitle>No invoices yet</EmptyTitle>
            <EmptyDescription>
              Invoices you send to customers show up here, with what they owe and when.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyActions>
            <Button>
              <PlusIcon aria-hidden />
              New invoice
            </Button>
          </EmptyActions>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead className="text-end">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.number}>
                <TableCell variant="name">{invoice.customer}</TableCell>
                <TableCell variant="meta" className="text-end">
                  {invoice.amount}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </TableFrame>
  );
}
