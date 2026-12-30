'use client';

import { useState } from 'react';

import { Pagination } from '@jobber-space/components/pagination';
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

// 47 invented customers, their names made of two lists, with the city they order from.
const firsts = [
  'Northwind',
  'Blue Harbour',
  'Green Leaf',
  'Oak & Iron',
  'Silver Birch',
  'Red Mill',
  'Old Bridge',
];

const seconds = ['Bakery', 'Cafe', 'Florists', 'Furniture', 'Books', 'Garage', 'Pharmacy'];

const cities = ['Chișinău', 'Bălți', 'Cahul', 'Orhei', 'Ungheni'];

const customers = Array.from({ length: 47 }, (_, index) => ({
  id: index + 1,
  name: `${firsts[index % firsts.length]} ${seconds[Math.floor(index / firsts.length)]}`,
  city: cities[index % cities.length] ?? '',
  orders: (index * 7) % 23,
}));

const pageSize = 5;

export default function UnderATable() {
  const [page, setPage] = useState(1);

  const first = (page - 1) * pageSize;
  const shown = customers.slice(first, first + pageSize);

  return (
    <TableFrame className="w-full max-w-2xl">
      <Table size="sm">
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>City</TableHead>
            <TableHead className="text-end">Orders</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell variant="name">{customer.name}</TableCell>
              <TableCell variant="fact">{customer.city}</TableCell>
              <TableCell variant="meta" className="text-end tabular-nums">
                {customer.orders}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TableFrameFooter>
        <span className="tabular-nums">
          {first + 1}–{first + shown.length} of {customers.length}
        </span>
        <Pagination
          aria-label="Customer pages"
          page={page}
          onPageChange={setPage}
          total={customers.length}
          pageSize={pageSize}
          className="ms-auto w-auto"
        />
      </TableFrameFooter>
    </TableFrame>
  );
}
