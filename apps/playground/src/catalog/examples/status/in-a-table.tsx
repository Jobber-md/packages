'use client';

import { Status, StatusIndicator } from '@jobber-space/components/status';
import {
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableHead,
  TableHeader,
  TableRow,
} from '@jobber-space/components/table';

const invoices = [
  { number: 'INV-0142', client: 'Ana Rusu', amount: '€ 240.00', state: 'paid' },
  { number: 'INV-0143', client: 'Ion Ceban', amount: '€ 1,180.00', state: 'overdue' },
  { number: 'INV-0144', client: 'Elena Popa', amount: '€ 96.50', state: 'sent' },
  { number: 'INV-0145', client: 'Mihai Lupu', amount: '€ 410.00', state: 'draft' },
] as const;

// Each state's word and colour, kept in one place so every table says it the same way.
const states = {
  paid: { label: 'Paid', tone: 'success' },
  overdue: { label: 'Overdue', tone: 'danger' },
  sent: { label: 'Sent', tone: 'info' },
  draft: { label: 'Draft', tone: 'neutral' },
} as const;

export default function InATable() {
  return (
    <TableFrame className="w-full max-w-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.number}>
              <TableCell>{invoice.number}</TableCell>
              <TableCell>{invoice.client}</TableCell>
              <TableCell>{invoice.amount}</TableCell>
              <TableCell>
                <Status tone={states[invoice.state].tone}>
                  <StatusIndicator />
                  {states[invoice.state].label}
                </Status>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableFrame>
  );
}
