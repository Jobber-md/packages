'use client';

import { Badge } from '@jobber-space/components/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableFrameFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@jobber-space/components/table';

type Status = 'paid' | 'due' | 'overdue';

// Invented invoices, in euros.
const invoices: {
  number: string;
  customer: string;
  status: Status;
  due: string;
  amount: number;
}[] = [
  { number: 'INV-1042', customer: 'Northwind Bakery', status: 'paid', due: '2 Dec', amount: 1240 },
  {
    number: 'INV-1043',
    customer: 'Blue Harbour Cafe',
    status: 'due',
    due: '18 Dec',
    amount: 386.5,
  },
  {
    number: 'INV-1044',
    customer: 'Green Leaf Florists',
    status: 'overdue',
    due: '28 Nov',
    amount: 912,
  },
  {
    number: 'INV-1045',
    customer: 'Oak & Iron Furniture',
    status: 'due',
    due: '22 Dec',
    amount: 4310,
  },
];

const statuses = {
  paid: { label: 'Paid', tone: 'success' },
  due: { label: 'Due', tone: 'neutral' },
  overdue: { label: 'Overdue', tone: 'danger' },
} as const;

const euros = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' });

export default function Invoices() {
  return (
    <TableFrame className="w-full max-w-2xl">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Due</TableHead>
            <TableHead className="text-end">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.number}>
              <TableCell variant="name">
                {invoice.customer}
                <span className="block text-sm text-neutral-muted">{invoice.number}</span>
              </TableCell>
              <TableCell variant="fact">
                <Badge tone={statuses[invoice.status].tone}>{statuses[invoice.status].label}</Badge>
              </TableCell>
              <TableCell variant="meta">{invoice.due}</TableCell>
              <TableCell variant="meta" className="text-end tabular-nums">
                {euros.format(invoice.amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TableFrameFooter>
        <span className="tabular-nums">4 invoices</span>
      </TableFrameFooter>
    </TableFrame>
  );
}
