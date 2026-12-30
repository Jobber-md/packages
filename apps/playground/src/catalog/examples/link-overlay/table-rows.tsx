'use client';

import { LinkOverlayLink } from '@jobber-space/components/link-overlay';
import {
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableHead,
  TableHeader,
  TableRow,
} from '@jobber-space/components/table';

const clients = [
  { id: 'ana', name: 'Ana Rusu', email: 'ana@example.com', orders: 12 },
  { id: 'ion', name: 'Ion Ceban', email: 'ion@example.com', orders: 3 },
  { id: 'elena', name: 'Elena Popa', email: 'elena@example.com', orders: 7 },
];

export default function TableRows() {
  return (
    <TableFrame className="w-full max-w-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Orders</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            // A table's row is the overlay already: the name's link alone opens it from anywhere in the row.
            <TableRow key={client.id}>
              <TableCell>
                <LinkOverlayLink href={`#${client.id}`} variant="text" className="font-medium">
                  {client.name}
                </LinkOverlayLink>
              </TableCell>
              <TableCell>{client.email}</TableCell>
              <TableCell>{client.orders}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableFrame>
  );
}
